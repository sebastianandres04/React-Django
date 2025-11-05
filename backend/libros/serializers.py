from rest_framework import serializers
from .models import Libro, UsuarioInterno, Prestamo
from django.contrib.auth import authenticate
import logging

logger = logging.getLogger(__name__)


class LibroSerializer(serializers.ModelSerializer):
    class Meta:
        model = Libro
        fields = '__all__'


class UsuarioInternoSerializer(serializers.ModelSerializer):
    class Meta:
        model = UsuarioInterno
        fields = '__all__'
    
    def validate_rut(self, value):
        logger.info(f"Validando RUT: {value} (tipo: {type(value)})")
        
        if not value or (isinstance(value, str) and not value.strip()):
            logger.info("RUT vacío, retornando None")
            return None
        
        value = value.strip()
        
        if self.instance:
            existing = UsuarioInterno.objects.filter(rut=value).exclude(pk=self.instance.pk)
        else:
            existing = UsuarioInterno.objects.filter(rut=value)
        
        if existing.exists():
            logger.warning(f"RUT duplicado encontrado: {value}")
            raise serializers.ValidationError("Ya existe un usuario con este RUT.")
        
        logger.info(f"RUT válido: {value}")
        return value
    
    def to_internal_value(self, data):
        if 'rut' in data and data['rut'] == '':
            data = data.copy()
            data['rut'] = None
        return super().to_internal_value(data)


class PrestamoSerializer(serializers.ModelSerializer):
    libro_titulo = serializers.CharField(source='libro.titulo', read_only=True)
    usuario_nombre = serializers.CharField(source='usuario.nombre', read_only=True)

    class Meta:
        model = Prestamo
        fields = ['id', 'libro', 'libro_titulo', 'usuario', 'usuario_nombre', 
                  'fecha_prestamo', 'fecha_devolucion', 'devuelto']


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError({'non_field_errors': ['Credenciales inválidas']})
            if not user.is_active:
                raise serializers.ValidationError({'non_field_errors': ['Usuario inactivo']})
            data['user'] = user
        else:
            raise serializers.ValidationError({'non_field_errors': ['Debe proporcionar username y password']})
        
        return data

