from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import login
from .models import Libro, UsuarioInterno, Prestamo
from .serializers import LibroSerializer, UsuarioInternoSerializer, PrestamoSerializer, LoginSerializer
from datetime import date
import logging

logger = logging.getLogger(__name__)


class LibroViewSet(viewsets.ModelViewSet):
    queryset = Libro.objects.all()
    serializer_class = LibroSerializer


class UsuarioInternoViewSet(viewsets.ModelViewSet):
    queryset = UsuarioInterno.objects.all()
    serializer_class = UsuarioInternoSerializer
    
    def create(self, request, *args, **kwargs):
        logger.info(f"Creando usuario con datos: {request.data}")
        logger.info(f"Usuario autenticado: {request.user}")
        
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            logger.error(f"Errores de validación: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            logger.info("Validación exitosa, intentando guardar...")
            self.perform_create(serializer)
            logger.info(f"Usuario creado exitosamente: {serializer.data}")
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        except Exception as e:
            logger.error(f"Error al crear usuario: {type(e).__name__}: {str(e)}", exc_info=True)
            error_msg = str(e).lower()
            error_type = type(e).__name__
            
            if 'unique' in error_msg or 'duplicate' in error_msg or 'integrity' in error_msg:
                return Response(
                    {'error': 'Ya existe un usuario con este RUT.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            return Response(
                {'error': f'Error al crear usuario: {error_type} - {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class PrestamoViewSet(viewsets.ModelViewSet):
    queryset = Prestamo.objects.all()
    serializer_class = PrestamoSerializer

    def perform_create(self, serializer):
        prestamo = serializer.save()
        libro = prestamo.libro
        libro.disponible = False
        libro.save()

    def perform_update(self, serializer):
        instance = self.get_object()
        serializer.save()
        updated_instance = serializer.instance
        
        if updated_instance.devuelto and not instance.devuelto:
            libro = updated_instance.libro
            libro.disponible = True
            if not updated_instance.fecha_devolucion:
                updated_instance.fecha_devolucion = date.today()
                updated_instance.save()
            libro.save()


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        login(request, user)
        return Response({
            'message': 'Login exitoso',
            'user': {
                'id': user.id,
                'username': user.username,
            }
        })
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    from django.contrib.auth import logout
    logout(request)
    return Response({'message': 'Logout exitoso'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_info_view(request):
    return Response({
        'user': {
            'id': request.user.id,
            'username': request.user.username,
        }
    })

