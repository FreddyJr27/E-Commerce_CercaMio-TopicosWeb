from django.contrib import admin
<<<<<<< HEAD
from .models import Usuario, Categoria, Producto, Dimensiones, Resena, Pedido
=======
from .models import Usuario, Categoria , Producto, Dimensiones, Resena, HistorialVenta 
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
# Register your models here.
admin.site.register(Usuario)
admin.site.register(Categoria)
admin.site.register(Producto)
admin.site.register(Dimensiones)
<<<<<<< HEAD
admin.site.register(Resena)
admin.site.register(Pedido)
=======
admin.site.register(Resena) 
admin.site.register(HistorialVenta)
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
