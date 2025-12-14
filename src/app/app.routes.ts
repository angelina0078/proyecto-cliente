import { Routes } from '@angular/router';
import { InicioComponent } from './navegador/inicio/inicio.component';
import { ProductosComponent } from './navegador/productos/productos.component';
import { ContactoComponent } from './navegador/contacto/contacto.component';
import { CarritoComponent } from './navegador/carrito/carrito.component';
import { QuienessomosComponent } from './pagina/quienessomos/quienessomos.component';
import { ComprasComponent } from './pagina/compras/compras.component';
import { InicioSesionComponent } from './menu/inicio-sesion/inicio-sesion.component';
import { RegistroComponent } from './menu/registro/registro.component';
import { AdminComponent } from './navegador/admin/admin.component';
import { TicketComponent } from './pagina/ticket/ticket.component';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },

  { path: 'inicio', component: InicioComponent },
  { path: 'contacto', component: ContactoComponent },
  { path: 'producto', component: ProductosComponent },
  { path: 'carrito', component: CarritoComponent },
  { path: 'quienessomos', component: QuienessomosComponent },
  { path: 'compra', component: ComprasComponent },
  { path: 'inicio-sesion', component: InicioSesionComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'compras', component: ComprasComponent },
  { path: 'admin', component: AdminComponent },

  // Ruta standalone para FormaPago
  {
    path: 'pago',
    loadComponent: () =>
      import('./pagina/forma-pago/forma-pago.component')
        .then(m => m.FormaPagoComponent)
  },

  // Ticket con parámetro id_compra
  {
    path: 'ticket/:id_compra',
    component: TicketComponent
  },

  // Ruta comodín para redirigir a inicio si no encuentra ninguna
  { path: '**', redirectTo: 'inicio' }
];
