import { Routes } from '@angular/router';
import { InicioComponent } from './navegador/inicio/inicio.component';
import { ProductosComponent } from './navegador/productos/productos.component';
import { ContactoComponent } from './navegador/contacto/contacto.component';
import { CarritoComponent } from './navegador/carrito/carrito.component';
import { FavoritosComponent } from './navegador/favorito/favorito.component';
import { PerfilComponent } from './menu/perfil/perfil.component';
import { QuienessomosComponent } from './pagina/quienessomos/quienessomos.component';
import { ComprasComponent } from './pagina/compras/compras.component';
import { ProductDetailComponent } from './pagina/detalle/detalle.component';
import { InicioSesionComponent } from './menu/inicio-s/inicio-s.component';
import { RegistroComponent } from './menu/registro/registro.component';

export const routes: Routes = [
    { path: '', redirectTo: 'inicio', pathMatch: 'full' },

    { path: 'perfil', component: PerfilComponent },

    { path: 'inicio', component: InicioComponent },

    { path: 'contacto', component: ContactoComponent },

    { path: 'producto', component: ProductosComponent },

    { path: 'carrito', component: CarritoComponent },

    { path: 'favorito', component: FavoritosComponent },

    { path: 'quienessomos', component: QuienessomosComponent },

    { path: 'compra', component: ComprasComponent },

    { path: 'inicio-s', component:InicioSesionComponent},

    {path: 'registro', component:RegistroComponent},
   
    { path: 'detalle/:id',component: ProductDetailComponent}

];
