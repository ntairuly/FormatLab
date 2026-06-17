from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    ExportView,
    FormatTextView,
    HistoryView,
    LogoutView,
    PresetDetailView,
    PresetView,
    ProfileView,
    RegisterView,
    TokenObtainPairView,
)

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
]
