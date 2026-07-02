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
    story_preview = models.TextField(blank=True)
    photo_url = models.TextField(blank=True)
    age = models.CharField(max_length=50, blank=True)
    archetype = models.CharField(max_length=100, blank=True)
    abilities = models.TextField(blank=True)
    lineage = models.TextField(blank=True)
    motivation = models.TextField(blank=True)
    secret = models.TextField(blank=True)
    defining_flaw = models.TextField(blank=True)
    avatar_index = models.IntegerField(default=0)
    custom_fields = models.JSONField(default=list, blank=True)


class StoryPrompt(models.Model):
    setting = models.CharField(max_length=255)
    protagonist = models.CharField(max_length=255)
    inciting_incident = models.CharField(max_length=255)


class WorldNote(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='world_notes')
    location_details = models.TextField(blank=True)
    flora_fauna = models.TextField(blank=True)
    magic_system = models.TextField(blank=True)


class StoryNode(models.Model):
    SHAPE_RECT = 'rect'
    SHAPE_OVAL = 'oval'
    SHAPE_CHOICES = [(SHAPE_RECT, 'Rectangle'), (SHAPE_OVAL, 'Oval')]

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='story_nodes')
    chapter_number = models.PositiveIntegerField(default=1)
    title = models.CharField(max_length=255, default='Untitled Chapter')
    short_description = models.TextField(blank=True)
    body_text = models.TextField(blank=True)
    image_url = models.CharField(max_length=500, blank=True)
    shape = models.CharField(max_length=16, choices=SHAPE_CHOICES, default=SHAPE_RECT)
    pos_x = models.FloatField(default=120)
    pos_y = models.FloatField(default=120)
    width = models.FloatField(default=200)
    height = models.FloatField(default=110)
    expanded = models.BooleanField(default=False)
    characters = models.ManyToManyField(Character, blank=True, related_name='story_nodes')


class StoryEdge(models.Model):
    TYPE_SEQUENTIAL = 'sequential'
    TYPE_SIMULTANEOUS = 'simultaneous'
    TYPE_CHOICES = [
        (TYPE_SEQUENTIAL, 'Sequential'),
        (TYPE_SIMULTANEOUS, 'Simultaneous'),
    ]

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='story_edges')
    source = models.ForeignKey(StoryNode, on_delete=models.CASCADE, related_name='outgoing_edges')
    target = models.ForeignKey(StoryNode, on_delete=models.CASCADE, related_name='incoming_edges')
    source_anchor = models.CharField(max_length=20, default='right')
    target_anchor = models.CharField(max_length=20, default='left')
    edge_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default=TYPE_SEQUENTIAL)


class StoryNote(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='story_notes')
    node = models.ForeignKey(StoryNode, on_delete=models.CASCADE, null=True, blank=True, related_name='notes')
    pos_x = models.FloatField(default=0)
    pos_y = models.FloatField(default=0)
    text = models.TextField(blank=True)
