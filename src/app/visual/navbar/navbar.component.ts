import { Component, AfterViewInit, inject, PLATFORM_ID } from '@angular/core';
import { RouterLink, RouterModule} from '@angular/router';
import { isPlatformBrowser } from '@angular/common';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink,RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements AfterViewInit {

  private platformId = inject(PLATFORM_ID);
  isBrowser = isPlatformBrowser(this.platformId); // Detecta si estamos en el navegador

  menuOpen = false;

  toggleUserMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;

    // SOLO se ejecuta en el navegador
    if (!this.isBrowser) return;

    const offcanvasEl = document.getElementById('offcanvas');
    const offcanvas = (window as any).bootstrap?.Offcanvas.getInstance(offcanvasEl);
    offcanvas?.hide();
  }

  cambiarFondo() {
    if (!this.isBrowser) return;

    const toggle = document.getElementById('toggle') as HTMLInputElement | null;
    const label_toggle = document.getElementById('label_toggle') as HTMLElement | null;

    if (!toggle || !label_toggle) return;

    const checked = toggle.checked;
    document.body.classList.toggle('dark', checked);

    label_toggle.innerHTML = checked
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    // Cerrar menú cuando se hace clic afuera
    document.addEventListener('click', (event) => {
      const menu = document.querySelector('.user-menu');
      const clickedInside = menu?.contains(event.target as Node);

      if (!clickedInside) {
        this.menuOpen = false;
      }
    });
  }

}
