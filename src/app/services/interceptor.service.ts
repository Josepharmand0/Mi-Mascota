import { Api, ApiConfig, LoginRequest, RecoverRequest, RegisterRequest, TbPerson, TbProfile, TbUser } from '../api-client/Api';
import { Alerta } from './alerts.service';

// ==========================
// Configuración de base URL
// ==========================
const BASE_URL = 'https://mimascotaapi.azurewebsites.net';

// ==========================
// Función centralizada para obtener el token
// ==========================
function getToken(): string | null {
  // Puedes adaptar esto si usas otro mecanismo para almacenar el token
  return localStorage.getItem('token');
}

// ==========================
// Configuración de la API generada por Swagger
// ==========================
const apiConfig: ApiConfig = {
  baseUrl: BASE_URL,
  securityWorker: () => {
    const token = getToken();
    return token
      ? {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      : {};
  },
};

const api = new Api(apiConfig);

// --------------------------------------------------------------------
// Manejo global de respuestas y errores, soportando response tipo Response y tipo JSON
// --------------------------------------------------------------------
async function handleResponse<T>(promise: Promise<any>): Promise<any | null> {
  try {
    const response = await promise;

    // Si recibes un objeto Response crudo (fetch Response)
    if (response instanceof Response) {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else {
        return await response.text(); // <-- Si es texto plano
      }
    }
  } catch (error: any) {
    // Si es un error con estructura JSON (con ok/message)
    if (error?.data && typeof error.data.ok !== 'undefined') {
      if (!error.data.ok && error.data.message) {
        await Alerta.AlertaError(error.data.message);
      }
      return error.data;
    }

    // Si el backend devolvió texto plano (ejemplo 400 o 401)
    if (typeof error === 'string') {
      await Alerta.AlertaError(error);
      return null;
    }

    // Si error es un objeto Response (por ejemplo, 400, 401, etc.)
    if (error instanceof Response) {
      try {
        const text = await error.text();
        await Alerta.AlertaError(text || `Error ${error.status}`);
      } catch {
        await Alerta.AlertaError(`Error ${error.status}`);
      }
      return null;
    }

    // Si error viene con un campo detail (por ejemplo, validaciones)
    if (error?.error?.title) {
      await Alerta.AlertaError(error.error.detail || 'Error inesperado');
    } else {
      await Alerta.AlertaError(error?.message || 'Error de red');
    }
    return null;
  }
}

// ==========================
// API Service: todos los métodos disponibles
// ==========================
export const ApiService = {
  login: (data: LoginRequest) => handleResponse<any>(api.api.loginCreate(data)),
  loginAdd: (data: RegisterRequest) => handleResponse<any>(api.api.loginRegisterCreate(data)),
  loginRecover: (data: RecoverRequest) => handleResponse<any>(api.api.loginRecoverCreate(data)),

  personsGet: () => handleResponse<any>(api.api.personsList()),
  personsAdd: (data: TbPerson) => handleResponse<any>(api.api.personsCreate(data)),
  personsGetId: (id: number) => handleResponse<any>(api.api.personsDetail(id)),
  personsPut: (id: number, data: TbPerson) => handleResponse<any>(api.api.personsUpdate(id, data)),
  personsDel: (id: number) => handleResponse<any>(api.api.personsDelete(id)),

  profileGet: () => handleResponse<any>(api.api.profilesList()),
  profileAdd: (data: TbProfile) => handleResponse<any>(api.api.profilesCreate(data)),
  profileGetId: (id: number) => handleResponse<any>(api.api.profilesDetail(id)),
  profilePut: (id: number, data: TbProfile) => handleResponse<any>(api.api.profilesUpdate(id, data)),
  profileDel: (id: number) => handleResponse<any>(api.api.profilesDelete(id)),

  usersGet: () => handleResponse<any>(api.api.usersList()),
  usersAdd: (data: TbUser) => handleResponse<any>(api.api.usersCreate(data)),
  usersGetId: (id: number) => handleResponse<any>(api.api.usersDetail(id)),
  usersPut: (id: number, data: TbUser) => handleResponse<any>(api.api.usersUpdate(id, data)),
  usersDel: (id: number) => handleResponse<any>(api.api.usersDelete(id)),
};

// ==========================
// Exporta TODOS los modelos/tipos/enums/interfaces/clases de la API generada
// ==========================
export * from '../api-client/Api';
