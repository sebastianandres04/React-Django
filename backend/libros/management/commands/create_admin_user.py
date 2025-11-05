from django.core.management.base import BaseCommand
from django.contrib.auth.models import User


class Command(BaseCommand):
    help = 'Crea un usuario administrador para acceder al sistema'

    def handle(self, *args, **options):
        username = 'admin'
        email = 'admin@biblioteca.com'
        password = 'admin123'
        
        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.WARNING(f'El usuario "{username}" ya existe')
            )
            return
        
        user = User.objects.create_superuser(
            username=username,
            email=email,
            password=password
        )
        
        self.stdout.write(
            self.style.SUCCESS(
                f'\n✓ Usuario creado exitosamente!\n\n'
                f'Usuario: {username}\n'
                f'Contraseña: {password}\n\n'
                f'Puedes usar estas credenciales para iniciar sesión en la aplicación.\n'
            )
        )
