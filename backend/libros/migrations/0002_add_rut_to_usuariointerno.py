from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('libros', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='usuariointerno',
            name='rut',
            field=models.CharField(blank=True, max_length=20, null=True, default=None),
        ),
        migrations.AlterField(
            model_name='usuariointerno',
            name='cargo',
            field=models.CharField(choices=[('docente', 'Docente'), ('alumno', 'Alumno')], max_length=50),
        ),
    ]
