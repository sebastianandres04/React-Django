from django.contrib import admin
from .models import Libro, UsuarioInterno, Prestamo


@admin.register(Libro)
class LibroAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'autor', 'año_publicacion', 'disponible')
    list_filter = ('disponible', 'año_publicacion')
    search_fields = ('titulo', 'autor')


@admin.register(UsuarioInterno)
class UsuarioInternoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'cargo')
    search_fields = ('nombre', 'cargo')


@admin.register(Prestamo)
class PrestamoAdmin(admin.ModelAdmin):
    list_display = ('libro', 'usuario', 'fecha_prestamo', 'fecha_devolucion', 'devuelto')
    list_filter = ('devuelto', 'fecha_prestamo')
    search_fields = ('libro__titulo', 'usuario__nombre')

