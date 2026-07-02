from django.conf import settings
from django.db import models


class UserProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    preferred_language = models.CharField(max_length=8, default='en')
    preferred_theme = models.CharField(max_length=16, default='light')


class Preset(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='presets')
    name = models.CharField(max_length=120)
    input_text = models.TextField(blank=True)
    output_text = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class FormattingHistory(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='history_items')
    input_text = models.TextField()
    output_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class Project(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=255, default='Untitled Masterpiece')
    current_text = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']


class Character(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='characters')
    name = models.CharField(max_length=150, blank=True)
    age = models.CharField(max_length=50, blank=True)
    archetype = models.CharField(max_length=100, blank=True)
    motivation = models.TextField(blank=True)
    secret = models.TextField(blank=True)
    defining_flaw = models.TextField(blank=True)
    avatar_index = models.IntegerField(default=0)


class StoryPrompt(models.Model):
    setting = models.CharField(max_length=255)
    protagonist = models.CharField(max_length=255)
    inciting_incident = models.CharField(max_length=255)


class WorldNote(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='world_notes')
    location_details = models.TextField(blank=True)
    flora_fauna = models.TextField(blank=True)
    magic_system = models.TextField(blank=True)
