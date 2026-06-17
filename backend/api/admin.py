from django.contrib import admin

from .models import FormattingHistory, Preset, UserProfile

admin.site.register(UserProfile)
admin.site.register(Preset)
admin.site.register(FormattingHistory)
