from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Character, FormattingHistory, Preset, Project, StoryPrompt, UserProfile, WorldNote


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(min_length=3, max_length=150)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError({'username': 'Username already exists.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
        )
        UserProfile.objects.get_or_create(user=user)
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = UserProfile
        fields = ('username', 'email', 'preferred_language', 'preferred_theme')


class PresetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Preset
        fields = ('id', 'name', 'input_text', 'output_text', 'created_at')


class FormattingHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = FormattingHistory
        fields = ('id', 'input_text', 'output_text', 'created_at')


class CharacterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Character
        fields = (
            'id',
            'project',
            'name',
            'age',
            'archetype',
            'motivation',
            'secret',
            'defining_flaw',
            'avatar_index',
        )
        read_only_fields = ('project',)


class WorldNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorldNote
        fields = ('id', 'project', 'location_details', 'flora_fauna', 'magic_system')
        read_only_fields = ('project',)


class ProjectSerializer(serializers.ModelSerializer):
    characters = CharacterSerializer(many=True, read_only=True)
    world_notes = WorldNoteSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = (
            'id',
            'title',
            'current_text',
            'created_at',
            'updated_at',
            'characters',
            'world_notes',
        )
        read_only_fields = ('created_at', 'updated_at')


class StoryPromptSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoryPrompt
        fields = ('id', 'setting', 'protagonist', 'inciting_incident')
