from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    CharacterViewSet,
    ExportView,
    FormatTextView,
    HistoryView,
    LogoutView,
    PresetDetailView,
    PresetView,
    ProfileView,
    ProjectViewSet,
    RegisterView,
    StoryPromptViewSet,
    WorldNoteViewSet,
)

router = DefaultRouter()
router.register('projects', ProjectViewSet, basename='project')
router.register('characters', CharacterViewSet, basename='character')
router.register('world-notes', WorldNoteViewSet, basename='world-note')
router.register('story-prompts', StoryPromptViewSet, basename='story-prompt')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('presets/', PresetView.as_view(), name='presets'),
    path('presets/<int:preset_id>/', PresetDetailView.as_view(), name='preset-detail'),
    path('history/', HistoryView.as_view(), name='history'),
    path('format/', FormatTextView.as_view(), name='format'),
    path('export/', ExportView.as_view(), name='export'),
    path('', include(router.urls)),
]
