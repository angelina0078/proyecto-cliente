import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Producto } from '../model/producto.model';

@Injectable({
  providedIn: 'root'
})
export class FavoritoService {

  private favoritoSubject = new BehaviorSubject<Producto[]>([]);
  favorito$ = this.favoritoSubject.asObservable();

  // ⭐⭐⭐ NUEVO: Saber si un producto está en favoritos
  esFavorito(id: number): boolean {
    return this.favoritoSubject.getValue().some(p => p.id === id);
  }

  // ⭐⭐⭐ NUEVO: alternar (agregar/eliminar)
  toggleFavorito(producto: Producto): boolean {
    const lista = this.favoritoSubject.getValue();
    const existe = lista.find(p => p.id === producto.id);

    if (existe) {
      // si existe → eliminar
      this.eliminarDeFavorito(producto.id);
      return false; // eliminado
    } else {
      // si no existe → agregar
      this.agregarAFavoritos(producto);
      return true; // añadido
    }
  }

  agregarAFavoritos(producto: Producto) {
    const favorito = this.favoritoSubject.getValue();
    const existe = favorito.find(p => p.id === producto.id);

    if (!existe) {
      this.favoritoSubject.next([...favorito, producto]);
    }
  }

  eliminarDeFavorito(productoId: number) {
    const actualizados = this.favoritoSubject.getValue()
      .filter(p => p.id !== productoId);

    this.favoritoSubject.next(actualizados);
  }

  vaciarFavorito() {
    this.favoritoSubject.next([]);
  }
}
