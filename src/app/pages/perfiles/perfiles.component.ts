import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as bootstrap from 'bootstrap';
import { ApiService, TbProfile } from '../../services/interceptor.service';
import { Alerta } from '../../services/alerts.service';

@Component({
  selector: 'app-perfiles',
  imports: [CommonModule, FormsModule],
  templateUrl: './perfiles.component.html',
  styleUrl: './perfiles.component.scss'
})
export class PerfilesComponent implements OnInit {
  perfiles: TbProfile[] = [];
  selectedProfile: TbProfile | null = null;
  modalRef: bootstrap.Modal | null = null;
  loading = false;
  loadingSave = false;

  formProfile: Partial<TbProfile> = {
    nameProfile: '',
    descriptionProfile: ''
  };

  ngOnInit(): void {
    this.loadPerfiles();
  }

  async loadPerfiles() {
    this.loading = true;
    this.perfiles = await ApiService.profileGet() || [];
    this.loading = false;
  }

  openModal(profile?: TbProfile) {
    if (profile) {
      this.selectedProfile = profile;
      this.formProfile = { ...profile };
    } else {
      this.selectedProfile = null;
      this.formProfile = { nameProfile: '', descriptionProfile: '' };
    }
    const modalElement = document.getElementById('perfilModal')!;
    this.modalRef = new bootstrap.Modal(modalElement);
    this.modalRef.show();
  }

  async saveProfile() {
    if (this.loadingSave) return; // Evita doble clic

    this.loadingSave = true;

    try{
      if (this.selectedProfile) {
        await ApiService.profilePut(this.selectedProfile.idProfile!, this.formProfile as TbProfile);
        Alerta.AlertaOKMessage('Perfil actualizado');
      } else {
        await ApiService.profileAdd(this.formProfile as TbProfile);
        Alerta.AlertaOKMessage('Perfil creado');
      }
      this.modalRef?.hide();
      this.loadPerfiles();
    } catch (error) {
      console.error(error);
    } finally {
      this.loadingSave = false; // Habilita nuevamente el botón
    }
  }

  async deleteProfile(id: number) {
    const result = await Alerta.AlertaConfirmacion('¿Seguro?', 'Esta acción no se puede deshacer');
    if (result.isConfirmed) {
      await ApiService.profileDel(id);
      Alerta.AlertaOKMessage('Perfil eliminado');
      this.loadPerfiles();
    }
  }
}
