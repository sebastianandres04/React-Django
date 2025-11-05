from django.db import models


class Libro(models.Model):
    titulo = models.CharField(max_length=200)
    autor = models.CharField(max_length=200)
    año_publicacion = models.IntegerField()
    disponible = models.BooleanField(default=True)

    class Meta:
        ordering = ['titulo']

    def __str__(self):
        return f"{self.titulo} - {self.autor}"


class UsuarioInterno(models.Model):
    nombre = models.CharField(max_length=100)
    rut = models.CharField(max_length=20, null=True, blank=True, default=None)
    cargo = models.CharField(max_length=50, choices=[('docente', 'Docente'), ('alumno', 'Alumno')])

    class Meta:
        ordering = ['nombre']

    def __str__(self):
        return f"{self.nombre} ({self.cargo})"


class Prestamo(models.Model):
    libro = models.ForeignKey(Libro, on_delete=models.CASCADE)
    usuario = models.ForeignKey(UsuarioInterno, on_delete=models.CASCADE)
    fecha_prestamo = models.DateField(auto_now_add=True)
    fecha_devolucion = models.DateField(null=True, blank=True)
    devuelto = models.BooleanField(default=False)

    class Meta:
        ordering = ['-fecha_prestamo']

    def __str__(self):
        return f"{self.libro.titulo} prestado a {self.usuario.nombre}"

