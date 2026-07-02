import io
import random
import uuid
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.storage import default_storage
from django.http import HttpResponse
from docx import Document
from reportlab.pdfgen import canvas
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .formatters import format_text
from .models import (
    Character,
    FormattingHistory,
    Preset,
    Project,
    StoryEdge,
    StoryNode,
    StoryNote,
    StoryPrompt,
    UserProfile,
    WorldNote,
)
from .serializers import (
    CharacterSerializer,
    FormattingHistorySerializer,
    PresetSerializer,
    ProjectSerializer,
    RegisterSerializer,
    StoryEdgeSerializer,
    StoryNodeSerializer,
    StoryNoteSerializer,
    StoryPromptSerializer,
    UserProfileSerializer,
    WorldNoteSerializer,
)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {'username': user.username, 'email': user.email},
            },
            status=status.HTTP_201_CREATED,
        )


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh = request.data.get('refresh')
        if refresh:
            try:
                token = RefreshToken(refresh)
                token.blacklist()
            except Exception:
                pass
        return Response({'detail': 'Logged out.'})


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        return Response(UserProfileSerializer(profile).data)

    def put(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PresetView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        presets = Preset.objects.filter(user=request.user)
        return Response(PresetSerializer(presets, many=True).data)

    def post(self, request):
        serializer = PresetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        preset = serializer.save(user=request.user)
        return Response(PresetSerializer(preset).data, status=status.HTTP_201_CREATED)


class PresetDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, preset_id):
        Preset.objects.filter(user=request.user, id=preset_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class HistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        history = FormattingHistory.objects.filter(user=request.user)
        return Response(FormattingHistorySerializer(history, many=True).data)

    def post(self, request):
        serializer = FormattingHistorySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = serializer.save(user=request.user)
        return Response(FormattingHistorySerializer(item).data, status=status.HTTP_201_CREATED)


class FormatTextView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        source = request.data.get('text', '')
        mode = request.data.get('mode', 'creative')
        options = request.data.get('options') or {}
        output = format_text(source, mode=mode, options=options)
        return Response({'output': output, 'mode': mode})


def _make_rtf(text: str) -> str:
    escaped = escape(text).replace('\n', '\\par ')
    return f'{{\\rtf1\\ansi {escaped}}}'


def _make_epub(title: str, text: str) -> bytes:
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w') as archive:
        archive.writestr('mimetype', 'application/epub+zip', compress_type=zipfile.ZIP_STORED)
        archive.writestr(
            'META-INF/container.xml',
            '<?xml version="1.0"?>'
            '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">'
            '<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>'
            '</rootfiles></container>',
        )
        paragraphs = ''.join(f'<p>{escape(line)}</p>' for line in (text.splitlines() or ['']))
        archive.writestr(
            'OEBPS/content.opf',
            f'<?xml version="1.0" encoding="UTF-8"?>'
            f'<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid">'
            f'<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">'
            f'<dc:title>{escape(title)}</dc:title>'
            f'<dc:language>en</dc:language>'
            f'</metadata>'
            f'<manifest>'
            f'<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml"/>'
            f'<item id="chapter" href="chapter.xhtml" media-type="application/xhtml+xml"/>'
            f'</manifest>'
            f'<spine><itemref idref="chapter"/></spine>'
            f'</package>',
        )
        archive.writestr(
            'OEBPS/chapter.xhtml',
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<html xmlns="http://www.w3.org/1999/xhtml">'
            f'<head><title>{escape(title)}</title></head>'
            f'<body>{paragraphs}</body></html>',
        )
        archive.writestr(
            'OEBPS/nav.xhtml',
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<html xmlns="http://www.w3.org/1999/xhtml">'
            f'<head><title>{escape(title)}</title></head>'
            f'<body><nav><h1>{escape(title)}</h1></nav></body></html>',
        )
    buffer.seek(0)
    return buffer.read()


class ExportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        text = request.data.get('text', '')
        file_type = request.data.get('type', 'txt').lower()
        title = request.data.get('title', 'FormatLab Export')

        if file_type == 'txt':
            response = HttpResponse(text, content_type='text/plain')
            response['Content-Disposition'] = 'attachment; filename="output.txt"'
            return response

        if file_type == 'rtf':
            response = HttpResponse(_make_rtf(text), content_type='application/rtf')
            response['Content-Disposition'] = 'attachment; filename="output.rtf"'
            return response

        if file_type == 'epub':
            response = HttpResponse(_make_epub(title, text), content_type='application/epub+zip')
            response['Content-Disposition'] = 'attachment; filename="output.epub"'
            return response

        if file_type == 'pdf':
            buffer = io.BytesIO()
            pdf = canvas.Canvas(buffer)
            y = 800
            for line in text.splitlines() or ['']:
                pdf.drawString(40, y, line[:120])
                y -= 16
                if y < 40:
                    pdf.showPage()
                    y = 800
            pdf.save()
            buffer.seek(0)
            response = HttpResponse(buffer.read(), content_type='application/pdf')
            response['Content-Disposition'] = 'attachment; filename="output.pdf"'
            return response

        if file_type == 'docx':
            doc = Document()
            for line in text.splitlines() or ['']:
                doc.add_paragraph(line)
            buffer = io.BytesIO()
            doc.save(buffer)
            buffer.seek(0)
            response = HttpResponse(
                buffer.read(),
                content_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            )
            response['Content-Disposition'] = 'attachment; filename="output.docx"'
            return response

        return Response({'detail': 'Unsupported format.'}, status=status.HTTP_400_BAD_REQUEST)


class CharacterPhotoUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        upload = request.FILES.get('photo')
        if not upload:
            return Response({'detail': 'No photo provided.'}, status=status.HTTP_400_BAD_REQUEST)

        extension = Path(upload.name).suffix.lower() or '.jpg'
        if extension not in {'.jpg', '.jpeg', '.png', '.webp', '.gif'}:
            return Response({'detail': 'Unsupported image type.'}, status=status.HTTP_400_BAD_REQUEST)

        filename = f'characters/{uuid.uuid4().hex}{extension}'
        saved_path = default_storage.save(filename, upload)
        url = f'{settings.MEDIA_URL}{saved_path}'.replace('\\', '/')
        return Response({'url': url}, status=status.HTTP_201_CREATED)


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Project.objects.filter(user=self.request.user).prefetch_related('characters', 'world_notes')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class CharacterViewSet(viewsets.ModelViewSet):
    serializer_class = CharacterSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Character.objects.filter(project__user=self.request.user)
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class WorldNoteViewSet(viewsets.ModelViewSet):
    serializer_class = WorldNoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = WorldNote.objects.filter(project__user=self.request.user)
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset

    def perform_create(self, serializer):
        project = Project.objects.get(id=self.request.data['project'], user=self.request.user)
        serializer.save(project=project)


class StoryPromptViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StoryPrompt.objects.all()
    serializer_class = StoryPromptSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def generate(self, request):
        seeds = list(StoryPrompt.objects.all())
        if not seeds:
            return Response({'prompt': ''})
        random_seed = request.query_params.get('random_seed', 'true').lower() != 'false'
        carbon = int(request.query_params.get('carbon', '100') or 100)
        index = random.randrange(len(seeds)) if random_seed else carbon % len(seeds)
        seed = seeds[index]
        prompt = (
            f'In {seed.setting}, {seed.protagonist} must confront '
            f'{seed.inciting_incident} before the story can move forward.'
        )
        return Response(
            {
                'prompt': prompt,
                'setting': seed.setting,
                'protagonist': seed.protagonist,
                'inciting_incident': seed.inciting_incident,
                'index': index,
            }
        )


class StoryNodeViewSet(viewsets.ModelViewSet):
    serializer_class = StoryNodeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = StoryNode.objects.filter(project__user=self.request.user).prefetch_related('characters')
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset

    def perform_create(self, serializer):
        project = Project.objects.get(id=self.request.data['project'], user=self.request.user)
        serializer.save(project=project)


class StoryEdgeViewSet(viewsets.ModelViewSet):
    serializer_class = StoryEdgeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = StoryEdge.objects.filter(project__user=self.request.user)
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset

    def perform_create(self, serializer):
        project = Project.objects.get(id=self.request.data['project'], user=self.request.user)
        serializer.save(project=project)


class StoryNoteViewSet(viewsets.ModelViewSet):
    serializer_class = StoryNoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = StoryNote.objects.filter(project__user=self.request.user)
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset

    def perform_create(self, serializer):
        project = Project.objects.get(id=self.request.data['project'], user=self.request.user)
        serializer.save(project=project)
