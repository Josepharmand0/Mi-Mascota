import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

const btnok = "#3085d6";

async function AlertaOK() {
  await Swal.fire({
    title: 'Éxito!',
    confirmButtonColor: btnok,
    confirmButtonText: 'OK',
    position: 'bottom-end',
    backdrop: false,
    timer: 3000,
    timerProgressBar: true
  });
}

async function AlertaOKMessage(Message: string) {
  await Swal.fire({
    title: 'Éxito!',
    text: Message,
    icon: 'success',
    confirmButtonColor: btnok,
    confirmButtonText: 'OK',
    position: 'bottom-end',
    backdrop: false,
    timer: 3000,
    timerProgressBar: true
  });
}

async function AlertaError(Message: string) {
  await Swal.fire({
    title: 'Error!',
    text: Message,
    icon: 'error',
    confirmButtonColor: btnok,
    confirmButtonText: 'OK'
  });
}

async function AlertaInfo(Message: string) {
  await Swal.fire({
    title: 'Alerta!',
    text: Message,
    icon: 'info',
    confirmButtonColor: btnok,
    confirmButtonText: 'OK'
  });
}

async function AlertaConfirmacion(titulo: string, mensaje: string) {
  return Swal.fire({
    title: titulo,
    text: mensaje,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: btnok,
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, confirmar',
    cancelButtonText: 'Cancelar'
  });
}

export const Alerta = {
  AlertaOK,
  AlertaOKMessage,
  AlertaError,
  AlertaInfo,
  AlertaConfirmacion
};

/*



function AlertaEliminar(ApiUrl, id) {
    swal.fire({
        title: '¿Estás seguro?',
        text: "Esta acción no se puede deshacer",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: btnok,
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, ¡Adelante!',
        cancelButtonText: 'No, cancelar',
    }).then((result) => {
        if (result.value) {
            ProcedureApi(ApiUrl + "/" + id, 'DELETE');
        } else if (result.dismiss === swal.DismissReason.cancel) {
            // Acción a realizar si se cancela la acción
            swal.fire(
                'Cancelado',
                'La acción se ha cancelado',
                'error'
            );
            document.querySelector('.swal2-confirm').style.backgroundColor = btnok;
            document.querySelector('.swal2-confirm').style.borderColor = btnok;
            return "NO";
        }
    })
}

*/
