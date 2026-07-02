from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('api', '0005_alter_character_photo_url'),
    ]

    operations = [
        migrations.AddField(
            model_name='storynode',
            name='short_description',
            field=models.TextField(blank=True),
        ),
    ]
