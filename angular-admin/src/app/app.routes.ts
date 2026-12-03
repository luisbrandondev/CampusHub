import { Routes } from '@angular/router';
import { LaboratorioListaComponent } from './components/laboratorio-lista/laboratorio-lista.component';
import { LaboratorioDetalleComponent } from './components/laboratorio-detalle/laboratorio-detalle.component';
import { LaboratorioFormularioComponent } from './components/laboratorio-formulario/laboratorio-formulario.component';
import { ReservaListaComponent } from './components/reserva-lista/reserva-lista.component';
import { NoEncontradoComponent } from './components/no-encontrado/no-encontrado.component';
import { LoginComponent } from './components/login/login.component';
import { adminGuard } from './guards/admin.guard';
// Las rutas concretas van antes que :id para que "nuevo" no se interprete como ID.
export const routes: Routes = [
  { path: 'login', component: LoginComponent, title: 'Acceso | CampusHub' },
  { path: '', redirectTo: 'laboratorios', pathMatch: 'full' },
  { path: 'laboratorios', canActivate: [adminGuard], component: LaboratorioListaComponent, title: 'Laboratorios | CampusHub' },
  { path: 'laboratorios/nuevo', canActivate: [adminGuard], component: LaboratorioFormularioComponent, title: 'Nuevo laboratorio | CampusHub' },
  { path: 'laboratorios/:id/editar', canActivate: [adminGuard], component: LaboratorioFormularioComponent, title: 'Editar laboratorio | CampusHub' },
  { path: 'laboratorios/:id', canActivate: [adminGuard], component: LaboratorioDetalleComponent, title: 'Detalle | CampusHub' },
  { path: 'reservas', canActivate: [adminGuard], component: ReservaListaComponent, title: 'Reservas | CampusHub' },
  { path: '**', component: NoEncontradoComponent, title: 'Página no encontrada | CampusHub' }
];
