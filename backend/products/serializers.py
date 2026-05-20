from rest_framework import serializers
from .models import Usuario, Categoria, Producto, Dimensiones, Resena, HistorialVenta


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = ['id', 'username', 'password', 'first_name', 'last_name', 'email', 'telefono', 'direccion', 'fecha_nacimiento', 'avatar']
        
        
class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion']


class DimensionesSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dimensiones
        fields = ['ancho', 'alto', 'profundidad', 'peso']


class ResenaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resena
        fields = ['id', 'producto','calificacion', 'comentario', 'fecha', 'nombre_usuario', 'email_usuario']
        extra_kwargs = {
            'calificacion': {'required': False, 'allow_null': True},
            'comentario': {'required': False, 'allow_blank': True, 'allow_null': True},
        }

class ProductoResenaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto
        fields = ['calificacion', 'comentario', 'fecha', 'nombre_usuario', 'email_usuario']


class HistorialVentaSerializer(serializers.ModelSerializer):
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)
    precio_unitario = serializers.SerializerMethodField()

    class Meta:
        model = HistorialVenta
        fields = [
            'id', 'codigo', 'usuario', 'usuario_username', 'cliente', 'producto',
            'cantidad', 'monto', 'estado', 'fecha', 'creado_en', 'actualizado_en', 'precio_unitario'
        ]
        extra_kwargs = {
            'usuario': {'required': True},
            'estado': {'required': False},
        }

    def get_precio_unitario(self, obj):
        try:
            producto = Producto.objects.get(titulo=obj.producto)
            return float(producto.precio)
        except Producto.DoesNotExist:
            # Si el producto fue eliminado o cambió de nombre, tratar de calcular
            # el precio original a partir del monto/cantidad si es posible
            if obj.cantidad and obj.cantidad > 0:
                return float(obj.monto / obj.cantidad)
            return 0.0

class ProductoSerializer(serializers.ModelSerializer):
    categoria_id = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all(), source='categoria'
    )
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    dimensiones = DimensionesSerializer()  # Habilitar lectura y escritura
    resenas = ResenaSerializer(many=True, read_only=True)

    class Meta:
        model = Producto
        fields = [
            'id', 'usuario','titulo', 'descripcion', 'precio', 'descuento', 'stock',
            'categoria_id', 'categoria_nombre', 'marca', 'imagen', 'dimensiones',
            'estado_disponibilidad', 'politica_devolucion',
            'cantidad_minima', 'sku', 'fecha_creacion', 'fecha_actualizacion', 'resenas'
        ]

    def create(self, validated_data):
        dimensiones_data = validated_data.pop('dimensiones', None)
        producto = Producto.objects.create(**validated_data)
        if dimensiones_data:
            dimensiones = Dimensiones.objects.create(**dimensiones_data)
            producto.dimensiones = dimensiones
            producto.save()
        return producto

    def update(self, instance, validated_data):
        dimensiones_data = validated_data.pop('dimensiones', None)

        # Actualizar los campos del producto
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Manejar las dimensiones asociadas
        if dimensiones_data:
            if instance.dimensiones:
                # Actualizar dimensiones existentes
                for attr, value in dimensiones_data.items():
                    setattr(instance.dimensiones, attr, value)
                instance.dimensiones.save()
            else:
                # Crear nuevas dimensiones si no existen
                dimensiones = Dimensiones.objects.create(**dimensiones_data)
                instance.dimensiones = dimensiones
                instance.save()

        return instance