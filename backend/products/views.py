from rest_framework import viewsets, permissions
from .models import Producto, Categoria, Resena, Dimensiones, Usuario, Pedido
from .serializers import (
    ProductoSerializer, 
    CategoriaSerializer, 
    ResenaSerializer, 
    DimensionesSerializer, 
    UsuarioSerializer,
    PedidoSerializer,
)
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import action

# Vistas para Producto
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    permission_classes = [permissions.AllowAny]  # Permitir acceso público (ajustar según necesidad)
    serializer_class = ProductoSerializer

# Vistas para Categoria
class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = CategoriaSerializer

# Vistas para Reseña
class ResenaViewSet(viewsets.ModelViewSet):
    queryset = Resena.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = ResenaSerializer

# Vistas para Dimensiones
class DimensionesViewSet(viewsets.ModelViewSet):
    queryset = Dimensiones.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = DimensionesSerializer

# Vistas para Usuario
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
                {'error': 'Email y contrasena son requeridos.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = Usuario.objects.filter(email=email, password=password).first()
        if not user:
            return Response({'error': 'Credenciales incorrectas.'}, status=status.HTTP_401_UNAUTHORIZED)

        return Response(
            {
                'id': user.id,
                'username': user.username,
                'email': user.email,
            },
            status=status.HTTP_200_OK,
        )


class PedidoViewSet(viewsets.ModelViewSet):
    queryset = Pedido.objects.select_related('producto', 'vendedor', 'comprador').all()
    permission_classes = [permissions.AllowAny]
    serializer_class = PedidoSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        vendedor_id = self.request.query_params.get('vendedor_id')
        comprador_id = self.request.query_params.get('comprador_id')
        estado = self.request.query_params.get('estado')

        if vendedor_id:
            queryset = queryset.filter(vendedor_id=vendedor_id)
        if comprador_id:
            queryset = queryset.filter(comprador_id=comprador_id)
        if estado:
            queryset = queryset.filter(estado=estado)

        return queryset.order_by('-fecha_creacion')

    def perform_create(self, serializer):
        producto = serializer.validated_data['producto']
        serializer.save(
            vendedor=producto.usuario,
            precio_unitario=serializer.validated_data.get('precio_unitario', producto.precio),
        )

class ProductoResenasAPIView(APIView):
    """
    Vista para obtener las reseñas asociadas a un producto.
    """
    def get(self, request, producto_id):
        try:
            producto = Producto.objects.get(id=producto_id)
            resenas = producto.resenas.all()  # Accede a las reseñas relacionadas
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
            serializer.save()  # Guarda la reseña en la base de datos
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)