import { Component, OnInit } from '@angular/core';
import { ApiService, TbPerson, TbProfile, TbUser } from '../../services/interceptor.service';
import * as bootstrap from 'bootstrap';
import { Alerta } from '../../services/alerts.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-usuarios',
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss'
})
export class UsuariosComponent implements OnInit {
  usuarios: TbUser[] = [];
  profiles: TbProfile[] = [];
  persons: TbPerson[] = [];

  selectedUser: TbUser | null = null;
  modalRef: bootstrap.Modal | null = null;
  loading = false;
  showPassword = false;
  loadingSave = false;

  // Datos para formulario
  formUser: Partial<TbUser> = {
    nameUser: '',
    passwordUser: '',
    idProfileUser: 0,
    idPersonUser: 0
  };

  async ngOnInit(): Promise<void> {
    this.loadUsuarios();
    this.profiles = await ApiService.profileGet() || [];
    this.persons = await ApiService.personsGet() || [];
  }

  async loadUsuarios() {
    this.loading = true;
    this.usuarios = await ApiService.usersGet() || [];
    this.loading = false;
  }

  openModal(user?: TbUser) {
    if (user) {
      this.selectedUser = user;
      this.formUser = { ...user, passwordUser: '' };
    } else {
      this.selectedUser = null;
      this.formUser = { nameUser: '', passwordUser: '', idProfileUser: 0, idPersonUser: 0 };
    }
    const modalElement = document.getElementById('usuarioModal')!;
    this.modalRef = new bootstrap.Modal(modalElement);
    this.modalRef.show();
  }

  async saveUser() {
    if (this.loadingSave) return; // Evita múltiples clics
    this.loadingSave = true;

    try{
      if (this.formUser.idProfileUser === 0 || this.formUser.idPersonUser === 0) {
        Alerta.AlertaError('Debe seleccionar un perfil y una persona');
        return;
      }

      if (this.selectedUser) {
        await ApiService.usersPut(this.selectedUser.idUser!, this.formUser as TbUser);
        Alerta.AlertaOKMessage('Usuario actualizado');
      } else {
        await ApiService.usersAdd(this.formUser as TbUser);
        Alerta.AlertaOKMessage('Usuario creado');
      }
      this.modalRef?.hide();
      this.loadUsuarios();
    } catch (error) {
      console.error(error);
    } finally {
      this.loadingSave = false;
    }
  }

  async deleteUser(id: number) {
    const result = await Alerta.AlertaConfirmacion('¿Seguro?', 'Esta acción no se puede deshacer');

    if (result.isConfirmed) {
      await ApiService.usersDel(id);
      Alerta.AlertaOKMessage('Usuario eliminado');
      this.loadUsuarios();
    }
  }

  // Helpers para mostrar nombres en la tabla
  getProfileName(idProfile?: number) {
    return this.profiles.find(p => p.idProfile === idProfile)?.nameProfile || 'N/A';
  }

  getPersonName(idPerson?: number) {
    const p = this.persons.find(per => per.idPerson === idPerson);
    return p ? `${p.namePerson} ${p.lastNamePerson}` : 'N/A';
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}
