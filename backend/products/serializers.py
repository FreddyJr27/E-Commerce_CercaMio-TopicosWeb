from rest_framework import serializers
<<<<<<< HEAD
from .models import Usuario, Categoria, Producto, Dimensiones, Resena, Pedido
=======
from .models import Usuario, Categoria, Producto, Dimensiones, Resena, HistorialVenta
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595


class UsuarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
<<<<<<< HEAD
        fields = [
            'id',
            'username',
            'password',
            'first_name',
            'last_name',
            'email',
            'telefono',
            'direccion',
            'fecha_nacimiento',
            'valoracion',
        ]
=======
        fields = ['id', 'username', 'password', 'first_name', 'last_name', 'email', 'telefono', 'direccion', 'fecha_nacimiento', 'avatar']
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
        
        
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
<<<<<<< HEAD
=======
        extra_kwargs = {
            'calificacion': {'required': False, 'allow_null': True},
            'comentario': {'required': False, 'allow_blank': True, 'allow_null': True},
        }
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595

class ProductoResenaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto
        fields = ['calificacion', 'comentario', 'fecha', 'nombre_usuario', 'email_usuario']

<<<<<<< HEAD
=======

class HistorialVentaSerializer(serializers.ModelSerializer):
    usuario_username = serializers.CharField(source='usuario.username', read_only=True)

    class Meta:
        model = HistorialVenta
        fields = [
            'id', 'codigo', 'usuario', 'usuario_username', 'cliente', 'producto',
            'cantidad', 'monto', 'estado', 'fecha', 'creado_en', 'actualizado_en'
        ]
        extra_kwargs = {
            'usuario': {'required': True},
            'estado': {'required': False},
        }

>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
class ProductoSerializer(serializers.ModelSerializer):
    categoria_id = serializers.PrimaryKeyRelatedField(
        queryset=Categoria.objects.all(), source='categoria'
    )
<<<<<<< HEAD
=======
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
    dimensiones = DimensionesSerializer()  # Habilitar lectura y escritura
    resenas = ResenaSerializer(many=True, read_only=True)

    class Meta:
        model = Producto
        fields = [
            'id', 'usuario','titulo', 'descripcion', 'precio', 'descuento', 'stock',
<<<<<<< HEAD
            'categoria_id', 'marca', 'imagen', 'dimensiones',
=======
            'categoria_id', 'categoria_nombre', 'marca', 'imagen', 'dimensiones',
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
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

<<<<<<< HEAD
        return instance


class PedidoSerializer(serializers.ModelSerializer):
    producto_titulo = serializers.CharField(source='producto.titulo', read_only=True)
    cliente_nombre = serializers.CharField(source='comprador.username', read_only=True)
    vendedor_nombre = serializers.CharField(source='vendedor.username', read_only=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Pedido
        fields = [
            'id',
            'producto',
            'producto_titulo',
            'vendedor',
            'vendedor_nombre',
            'comprador',
            'cliente_nombre',
            'cantidad',
            'precio_unitario',
            'total',
            'estado',
            'fecha_creacion',
            'fecha_actualizacion',
        ]
        extra_kwargs = {
            'vendedor': {'read_only': True},
            'precio_unitario': {'required': False},
        }

    def get_total(self, obj):
        return obj.total
=======
        return instance
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
