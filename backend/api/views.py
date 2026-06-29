import io

from django.contrib.auth.models import User
from django.http import HttpResponse
from docx import Document
from reportlab.pdfgen import canvas
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .formatters import format_text
from .models import FormattingHistory, Preset, UserProfile
from .serializers import (
    FormattingHistorySerializer,
    PresetSerializer,
    RegisterSerializer,
    UserProfileSerializer,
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


class ExportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        text = request.data.get('text', '')
        file_type = request.data.get('type', 'txt').lower()

        if file_type == 'txt':
            response = HttpResponse(text, content_type='text/plain')
            response['Content-Disposition'] = 'attachment; filename="output.txt"'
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
