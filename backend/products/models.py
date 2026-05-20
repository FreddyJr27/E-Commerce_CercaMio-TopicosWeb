from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator
<<<<<<< HEAD

=======
from django.utils import timezone
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595

class Usuario(AbstractUser):
    AbstractUser._meta.get_field('email')._unique = True
    telefono = models.CharField(max_length=20, blank=True, null=True)
    direccion = models.CharField(max_length=255, blank=True, null=True)
    fecha_nacimiento = models.DateField(blank=True, null=True)
<<<<<<< HEAD
    valoracion = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    # Agregar related_name a los campos de grupos y permisos
=======
    avatar = models.TextField(blank=True, null=True)
        # Agregar related_name a los campos de grupos y permisos
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='usuario_set',
        blank=True,
        help_text='Los grupos a los que pertenece este usuario.',
        verbose_name='grupos'
    )

    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='usuario_set',
        blank=True,
        help_text='Permisos específicos para este usuario.',
        verbose_name='permisos de usuario'
    )

class Categoria(models.Model):
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nombre

class Producto(models.Model):
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='productos')
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField()
    precio = models.DecimalField(max_digits=20, decimal_places=2)
    descuento = models.DecimalField(max_digits=5, decimal_places=2, blank=True, null=True)
    stock = models.PositiveIntegerField()
    categoria = models.ForeignKey('Categoria', on_delete=models.CASCADE, related_name='productos')
    marca = models.CharField(max_length=100)
    imagen = models.TextField()
    dimensiones = models.OneToOneField(
        'Dimensiones',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='producto'
    )
    estado_disponibilidad = models.CharField(max_length=50)
    politica_devolucion = models.CharField(max_length=200)
    cantidad_minima = models.PositiveIntegerField()
    sku = models.CharField(max_length=20, unique=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.titulo


class Dimensiones(models.Model):
    ancho = models.DecimalField(max_digits=5, decimal_places=2)
    alto = models.DecimalField(max_digits=5, decimal_places=2)
    profundidad = models.DecimalField(max_digits=5, decimal_places=2)
    peso = models.DecimalField(max_digits=5, decimal_places=2)
    def __str__(self):
        return f'{self.ancho} x {self.alto} x {self.profundidad}'
    # Aquí se añade related_name para evitar conflictos


class Resena(models.Model):
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name='resenas')
    calificacion = models.PositiveSmallIntegerField(
<<<<<<< HEAD
=======
        null=True,
        blank=True,
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
        validators=[
            MinValueValidator(1),  # Valor mínimo permitido
            MaxValueValidator(5)   # Valor máximo permitido
        ]
    )
<<<<<<< HEAD
    comentario = models.TextField()
    fecha = models.DateTimeField()
=======
    comentario = models.TextField(blank=True, null=True)
    fecha = models.DateTimeField(auto_now_add=True)
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
    nombre_usuario = models.CharField(max_length=100)
    email_usuario = models.EmailField()

    def __str__(self):
        return f'{self.calificacion} por {self.nombre_usuario} del producto {self.producto}'


<<<<<<< HEAD
class Pedido(models.Model):
    ESTADO_EN_PROCESO = 'en_proceso'
    ESTADO_PAGADO = 'pagado'
    ESTADO_CANCELADO = 'cancelado'
    ESTADOS = [
        (ESTADO_EN_PROCESO, 'En proceso'),
        (ESTADO_PAGADO, 'Pagado'),
        (ESTADO_CANCELADO, 'Cancelado'),
    ]

    producto = models.ForeignKey(Producto, on_delete=models.PROTECT, related_name='pedidos')
    vendedor = models.ForeignKey(
        Usuario,
        on_delete=models.CASCADE,
        related_name='pedidos_como_vendedor',
    )
    comprador = models.ForeignKey(
        Usuario,
        on_delete=models.CASCADE,
        related_name='pedidos_como_comprador',
    )
    cantidad = models.PositiveIntegerField(default=1)
    precio_unitario = models.DecimalField(max_digits=20, decimal_places=2)
    estado = models.CharField(max_length=20, choices=ESTADOS, default=ESTADO_EN_PROCESO)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    @property
    def total(self):
        return self.cantidad * self.precio_unitario

    def __str__(self):
        return f'Pedido #{self.id} - {self.producto.titulo}'
=======
class HistorialVenta(models.Model):
    class EstadoVenta(models.TextChoices):
        EN_PROCESO = 'en proceso', 'En proceso'
        ACEPTADA = 'aceptada', 'Aceptada'
        CANCELADA = 'cancelada', 'Cancelada'
        ENTREGADA = 'entregada', 'Entregada'

    codigo = models.CharField(max_length=20, unique=True)
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='historial_ventas')
    cliente = models.CharField(max_length=150)
    producto = models.CharField(max_length=200)
    cantidad = models.PositiveIntegerField(default=1)
    monto = models.DecimalField(max_digits=12, decimal_places=2)
    estado = models.CharField(max_length=20, choices=EstadoVenta.choices, default=EstadoVenta.EN_PROCESO)
    fecha = models.DateField(default=timezone.localdate)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.codigo} - {self.producto} - {self.estado}'
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
