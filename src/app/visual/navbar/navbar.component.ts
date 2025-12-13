import { Component, Inject, OnInit, PLATFORM_ID, AfterViewInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BuscadorService } from '../../servicios/buscador.service';
import { AuthService } from '../../servicios/auth.service';
import { CarritoService } from '../../servicios/carrito.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterModule, CommonModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, AfterViewInit {

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private carritoService: CarritoService,
    private buscadorService: BuscadorService,
    public authService: AuthService
  ) {}

  isBrowser = false;
  menuOpen = false;
  searchText = "";
  cantidadProductos = 0;
  modoOscuroActivado = false;
  usuario: any = null;

  ngOnInit(): void {
    this.isBrowser = isPlatformBrowser(this.platformId);

    // Recuperar usuario si ya existe
    this.usuario = this.authService.getUsuario();

    // Si está logueado cargar carrito, si no vaciarlo
    if (this.authService.isLoggedIn()) {
      this.carritoService.cargarCarrito().subscribe();
    } else {
      this.carritoService.vaciarCarrito();
    }

    // Actualizar cantidad de productos en tiempo real
    this.carritoService.carrito$.subscribe(items => {
      this.cantidadProductos = items.reduce(
        (acc, item) => acc + Number(item.cantidad || 1),
        0
      );
    });

    // Cuando el usuario inicia sesión
    this.authService.loginEvent.subscribe(() => {
      this.usuario = this.authService.getUsuario();
      this.carritoService.cargarCarrito().subscribe();
    });

    // Modo oscuro
    if (this.isBrowser) {
      this.modoOscuroActivado = localStorage.getItem('modoOscuro') === 'true';
      this.aplicarModoOscuro();
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    // Cerrar menú del usuario al hacer clic afuera
    document.addEventListener('click', (event) => {
      const menu = document.querySelector('.user-menu');
      const clickedInside = menu?.contains(event.target as Node);
      if (!clickedInside) this.menuOpen = false;
    });
  }

  toggleUserMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;

    if (!this.isBrowser) return;

    // Si hay offcanvas abierto, cerrarlo
    const offcanvasEl = document.getElementById('offcanvas');
    const offcanvas = (window as any).bootstrap?.Offcanvas.getInstance(offcanvasEl);
    offcanvas?.hide();
  }

  alternarModoOscuro() {
    this.modoOscuroActivado = !this.modoOscuroActivado;
    localStorage.setItem('modoOscuro', String(this.modoOscuroActivado));
    this.aplicarModoOscuro();
  }

  private aplicarModoOscuro() {
    if (!this.isBrowser) return;
    document.body.classList.toggle('dark-mode', this.modoOscuroActivado);
  }

  logout() {
    this.authService.logout();
    this.usuario = null;
    this.cantidadProductos = 0;
    this.carritoService.vaciarCarrito();
  }

  onBuscar(event: any) {
    this.buscadorService.setFiltro(event.target.value);
  }
}
