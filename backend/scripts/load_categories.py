from products.models import Categoria
import json

with open('categories.json') as archivo:
    categorias = json.load(archivo)

# En caso de tener que vaciar la base de datos primero
#Categoria.objects.all().delete()
<<<<<<< HEAD
for categoria in categorias:
    categoria_obj = Categoria.objects.filter(nombre=categoria['name']).first()
    if not categoria_obj:
        Categoria.objects.create(nombre=categoria['name'], descripcion='')
=======
Categoria.objects.bulk_create(
    Categoria(nombre=categoria['name']) for categoria in categorias)
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
