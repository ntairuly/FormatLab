from django.contrib import admin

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

admin.site.register(UserProfile)
admin.site.register(Preset)
admin.site.register(FormattingHistory)
admin.site.register(Project)
admin.site.register(Character)
admin.site.register(StoryPrompt)
admin.site.register(WorldNote)
admin.site.register(StoryNode)
admin.site.register(StoryEdge)
admin.site.register(StoryNote)
