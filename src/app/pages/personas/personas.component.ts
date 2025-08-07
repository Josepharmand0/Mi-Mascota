import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as bootstrap from 'bootstrap';
import { ApiService, TbPerson } from '../../services/interceptor.service';
import { Alerta } from '../../services/alerts.service';

@Component({
  selector: 'app-personas',
  imports: [CommonModule, FormsModule],
  templateUrl: './personas.component.html',
  styleUrl: './personas.component.scss'
})
export class PersonasComponent implements OnInit {
  personas: TbPerson[] = [];
  selectedPerson: TbPerson | null = null;
  modalRef: bootstrap.Modal | null = null;
  loading = false;
  loadingSave = false;

  formPerson: Partial<TbPerson> = {
    namePerson: '',
    lastNamePerson: '',
    emailPerson: '',
    telefonePerson: '',
    addressPerson: ''
  };

  ngOnInit(): void {
    this.loadPersonas();
  }

  async loadPersonas() {
    this.loading = true;
    this.personas = await ApiService.personsGet() || [];
    this.loading = false;
  }

  openModal(person?: TbPerson) {
    if (person) {
      this.selectedPerson = person;
      this.formPerson = { ...person };
    } else {
      this.selectedPerson = null;
      this.formPerson = { namePerson: '', lastNamePerson: '', emailPerson: '', telefonePerson: '', addressPerson: '' };
    }
    const modalElement = document.getElementById('personaModal')!;
    this.modalRef = new bootstrap.Modal(modalElement);
    this.modalRef.show();
  }

  async savePerson() {
    if (this.loadingSave) return; // Evita múltiples clics

    this.loadingSave = true;

    try{
      if (this.selectedPerson) {
        await ApiService.personsPut(this.selectedPerson.idPerson!, this.formPerson as TbPerson);
        Alerta.AlertaOKMessage('Persona actualizada');
      } else {
        await ApiService.personsAdd(this.formPerson as TbPerson);
        Alerta.AlertaOKMessage('Persona creada');
      }
      this.modalRef?.hide();
      this.loadPersonas();
    } catch (error) {
      console.error(error);
    } finally {
      this.loadingSave = false;
    }
  }

  async deletePerson(id: number) {
    const result = await Alerta.AlertaConfirmacion('¿Seguro?', 'Esta acción no se puede deshacer');
    if (result.isConfirmed) {
      await ApiService.personsDel(id);
      Alerta.AlertaOKMessage('Persona eliminada');
      this.loadPersonas();
    }
  }
}
