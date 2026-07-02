from django.db import migrations

SEEDS = [
    (
        'a misty valley where old gods trade secrets for starlight',
        'a reluctant cartographer',
        'a map that redraws itself each dawn',
    ),
    (
        'a coastal city built on the bones of a leviathan',
        'a lighthouse keeper who hears voices in the fog',
        'the tide begins returning messages in bottles from the dead',
    ),
    (
        'an orbital library drifting beyond the last colony',
        'a junior archivist with a forbidden bookmark',
        'a catalog entry that predicts tomorrow\'s disasters',
    ),
    (
        'a desert market that appears only during eclipses',
        'a spice merchant who barters in memories',
        'a customer offering a memory that belongs to the protagonist',
    ),
    (
        'a kingdom where music is taxed by the note',
        'a street violinist composing a revolution',
        'the royal tuner arrives to silence the final chord',
    ),
    (
        'a rainforest canopy wired with bioluminescent relays',
        'a botanist mapping conversations between trees',
        'the forest asks for a name in exchange for safe passage',
    ),
    (
        'a snowbound monastery guarding a door with no hinges',
        'a novice sworn to silence for seven winters',
        'footprints appear on the inside of the locked door',
    ),
    (
        'a metropolis where dreams are broadcast as weather reports',
        'an insomniac courier delivering unread dreams',
        'the forecast names the protagonist as the next storm',
    ),
]


def seed_story_prompts(apps, schema_editor):
    StoryPrompt = apps.get_model('api', 'StoryPrompt')
    for setting, protagonist, inciting_incident in SEEDS:
        StoryPrompt.objects.create(
            setting=setting,
            protagonist=protagonist,
            inciting_incident=inciting_incident,
        )


def unseed_story_prompts(apps, schema_editor):
    StoryPrompt = apps.get_model('api', 'StoryPrompt')
    StoryPrompt.objects.all().delete()


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0002_storyprompt_project_character_worldnote'),
    ]

    operations = [
        migrations.RunPython(seed_story_prompts, unseed_story_prompts),
    ]
