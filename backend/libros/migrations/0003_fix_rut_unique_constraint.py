from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('libros', '0002_add_rut_to_usuariointerno'),
    ]

    operations = [
        migrations.AlterField(
            model_name='usuariointerno',
            name='rut',
            field=models.CharField(blank=True, default=None, max_length=20, null=True),
        ),
    ]
