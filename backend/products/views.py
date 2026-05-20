from django.contrib.auth import authenticate
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Categoria, Dimensiones, HistorialVenta, Producto, Resena, Usuario
from .serializers import (
    CategoriaSerializer,
    DimensionesSerializer,
    HistorialVentaSerializer,
    ProductoSerializer,
    ResenaSerializer,
    UsuarioSerializer,
)


class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductoSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        usuario_id = self.request.query_params.get('usuario')
        if usuario_id:
            queryset = queryset.filter(usuario_id=usuario_id)
        return queryset


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = CategoriaSerializer


class ResenaViewSet(viewsets.ModelViewSet):
    queryset = Resena.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = ResenaSerializer


class DimensionesViewSet(viewsets.ModelViewSet):
    queryset = Dimensiones.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = DimensionesSerializer


class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = UsuarioSerializer

    @action(detail=False, methods=['post'], url_path='login')
    def login(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response(
                {'error': 'Email y contraseña son requeridos'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(username=email, password=password)
        if user:
            return Response({'message': 'Usuario autenticado exitosamente'}, status=status.HTTP_200_OK)
        return Response({'error': 'Usuario no encontrado'}, status=status.HTTP_404_NOT_FOUND)


class HistorialVentaViewSet(viewsets.ModelViewSet):
    queryset = HistorialVenta.objects.select_related('usuario').all().order_by('-creado_en')
    permission_classes = [permissions.AllowAny]
    serializer_class = HistorialVentaSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        usuario_id = self.request.query_params.get('usuario')
        estado = self.request.query_params.get('estado')

        if usuario_id:
            queryset = queryset.filter(usuario_id=usuario_id)
        if estado:
            queryset = queryset.filter(estado=estado)

        return queryset

    def perform_update(self, serializer):
        from rest_framework.exceptions import ValidationError
        
        instance = self.get_object()
        estado_anterior = instance.estado
        cantidad_anterior = instance.cantidad
        
        # Validar y actualizar venta
        venta_actualizada = serializer.save()

        # Si cambió la cantidad pero NO estamos aceptando la orden aún,
        # recalcular el monto total basado en la nueva cantidad y el precio del producto
        if venta_actualizada.cantidad != cantidad_anterior:
            try:
                producto_obj = Producto.objects.get(titulo=venta_actualizada.producto)
                venta_actualizada.monto = producto_obj.precio * venta_actualizada.cantidad
                venta_actualizada.save()
            except Producto.DoesNotExist:
                # Si no encuentra el producto, calcula el precio unitario anterior
                # y lo multiplica por la nueva cantidad
                if cantidad_anterior > 0:
                    precio_unitario = instance.monto / cantidad_anterior
                    venta_actualizada.monto = precio_unitario * venta_actualizada.cantidad
                    venta_actualizada.save()

        # Verificamos si cambió a "aceptada"
        if estado_anterior != "aceptada" and venta_actualizada.estado == "aceptada":
            try:
                # Buscamos el producto por su título (ya que se guarda como texto)
                producto_obj = Producto.objects.get(titulo=venta_actualizada.producto)
                
                # Descontar el stock
                if producto_obj.stock >= venta_actualizada.cantidad:
                    producto_obj.stock -= venta_actualizada.cantidad
                    producto_obj.save()
                else:
                    # Revertimos a estado anterior si no hay stock
                    venta_actualizada.estado = estado_anterior
                    venta_actualizada.save()
                    raise ValidationError(
                        {'error': f"Stock insuficiente. Solo quedan {producto_obj.stock} unidades."}
                    )
            except Producto.DoesNotExist:
                # Si el producto se eliminó o cambió de nombre y ya no existe
                pass


class ProductoResenasAPIView(APIView):
    """Vista para obtener las reseñas asociadas a un producto."""

    def get(self, request, producto_id):
        try:
            producto = Producto.objects.get(id=producto_id)
            resenas = producto.resenas.all()
            serializer = ResenaSerializer(resenas, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Producto.DoesNotExist:
            return Response({"error": "Producto no encontrado"}, status=status.HTTP_404_NOT_FOUND)

    def post(self, request, producto_id):
        try:
            producto = Producto.objects.get(id=producto_id)
        except Producto.DoesNotExist:
            return Response({"error": "Producto no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        data = request.data
        data['producto'] = producto.id

        serializer = ResenaSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)