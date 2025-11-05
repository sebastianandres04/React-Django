from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LibroViewSet, UsuarioInternoViewSet, PrestamoViewSet, login_view, logout_view, user_info_view

router = DefaultRouter()
router.register(r'libros', LibroViewSet)
router.register(r'usuarios', UsuarioInternoViewSet)
router.register(r'prestamos', PrestamoViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', login_view, name='login'),
    path('auth/logout/', logout_view, name='logout'),
    path('auth/user/', user_info_view, name='user_info'),
]

