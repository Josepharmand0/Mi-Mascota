/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface LoginRequest {
  userName?: string | null;
  password?: string | null;
}

export interface RecoverRequest {
  email?: string | null;
}

export interface RegisterRequest {
  userName?: string | null;
  password?: string | null;
  /** @format int32 */
  idPerson?: number;
  /** @format int32 */
  idProfile?: number;
}

export interface TbPerson {
  /** @format int32 */
  idPerson?: number | null;
  namePerson?: string | null;
  lastNamePerson?: string | null;
  emailPerson?: string | null;
  telefonePerson?: string | null;
  addressPerson?: string | null;
  activePerson?: boolean | null;
  /** @format date-time */
  creationDatePerson?: string | null;
  /** @format date-time */
  updateDatePerson?: string | null;
  tbUsers?: TbUser[] | null;
}

export interface TbProfile {
  /** @format int32 */
  idProfile?: number | null;
  nameProfile?: string | null;
  descriptionProfile?: string | null;
  activeProfile?: boolean | null;
  /** @format date-time */
  creationDateProfile?: string | null;
  /** @format date-time */
  updateDateProfile?: string | null;
  tbUsers?: TbUser[] | null;
}

export interface TbUser {
  /** @format int32 */
  idUser?: number | null;
  /** @format int32 */
  idPersonUser?: number;
  /** @format int32 */
  idProfileUser?: number;
  nameUser?: string | null;
  passwordUser?: string | null;
  activeUser?: boolean | null;
  /** @format date-time */
  creationDateUser?: string | null;
  /** @format date-time */
  updateDateUser?: string | null;
  idPersonUserNavigation?: TbPerson;
  idProfileUserNavigation?: TbProfile;
}

export type QueryParamsType = Record<string | number, any>;
export type ResponseFormat = keyof Omit<Body, "body" | "bodyUsed">;

export interface FullRequestParams extends Omit<RequestInit, "body"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseFormat;
  /** request body */
  body?: unknown;
  /** base url */
  baseUrl?: string;
  /** request cancellation token */
  cancelToken?: CancelToken;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown> {
  baseUrl?: string;
  baseApiParams?: Omit<RequestParams, "baseUrl" | "cancelToken" | "signal">;
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<RequestParams | void> | RequestParams | void;
  customFetch?: typeof fetch;
}

export interface HttpResponse<D extends unknown, E extends unknown = unknown>
  extends Response {
  data: D;
  error: E;
}

type CancelToken = Symbol | string | number;

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public baseUrl: string = "";
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private abortControllers = new Map<CancelToken, AbortController>();
  private customFetch = (...fetchParams: Parameters<typeof fetch>) =>
    fetch(...fetchParams);

  private baseApiParams: RequestParams = {
    credentials: "same-origin",
    headers: {},
    redirect: "follow",
    referrerPolicy: "no-referrer",
  };

  constructor(apiConfig: ApiConfig<SecurityDataType> = {}) {
    Object.assign(this, apiConfig);
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected encodeQueryParam(key: string, value: any) {
    const encodedKey = encodeURIComponent(key);
    return `${encodedKey}=${encodeURIComponent(typeof value === "number" ? value : `${value}`)}`;
  }

  protected addQueryParam(query: QueryParamsType, key: string) {
    return this.encodeQueryParam(key, query[key]);
  }

  protected addArrayQueryParam(query: QueryParamsType, key: string) {
    const value = query[key];
    return value.map((v: any) => this.encodeQueryParam(key, v)).join("&");
  }

  protected toQueryString(rawQuery?: QueryParamsType): string {
    const query = rawQuery || {};
    const keys = Object.keys(query).filter(
      (key) => "undefined" !== typeof query[key],
    );
    return keys
      .map((key) =>
        Array.isArray(query[key])
          ? this.addArrayQueryParam(query, key)
          : this.addQueryParam(query, key),
      )
      .join("&");
  }

  protected addQueryParams(rawQuery?: QueryParamsType): string {
    const queryString = this.toQueryString(rawQuery);
    return queryString ? `?${queryString}` : "";
  }

  private contentFormatters: Record<ContentType, (input: any) => any> = {
    [ContentType.Json]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.JsonApi]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.Text]: (input: any) =>
      input !== null && typeof input !== "string"
        ? JSON.stringify(input)
        : input,
    [ContentType.FormData]: (input: any) =>
      Object.keys(input || {}).reduce((formData, key) => {
        const property = input[key];
        formData.append(
          key,
          property instanceof Blob
            ? property
            : typeof property === "object" && property !== null
              ? JSON.stringify(property)
              : `${property}`,
        );
        return formData;
      }, new FormData()),
    [ContentType.UrlEncoded]: (input: any) => this.toQueryString(input),
  };

  protected mergeRequestParams(
    params1: RequestParams,
    params2?: RequestParams,
  ): RequestParams {
    return {
      ...this.baseApiParams,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...(this.baseApiParams.headers || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected createAbortSignal = (
    cancelToken: CancelToken,
  ): AbortSignal | undefined => {
    if (this.abortControllers.has(cancelToken)) {
      const abortController = this.abortControllers.get(cancelToken);
      if (abortController) {
        return abortController.signal;
      }
      return void 0;
    }

    const abortController = new AbortController();
    this.abortControllers.set(cancelToken, abortController);
    return abortController.signal;
  };

  public abortRequest = (cancelToken: CancelToken) => {
    const abortController = this.abortControllers.get(cancelToken);

    if (abortController) {
      abortController.abort();
      this.abortControllers.delete(cancelToken);
    }
  };

  public request = async <T = any, E = any>({
    body,
    secure,
    path,
    type,
    query,
    format,
    baseUrl,
    cancelToken,
    ...params
  }: FullRequestParams): Promise<HttpResponse<T, E>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.baseApiParams.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const queryString = query && this.toQueryString(query);
    const payloadFormatter = this.contentFormatters[type || ContentType.Json];
    const responseFormat = format || requestParams.format;

    return this.customFetch(
      `${baseUrl || this.baseUrl || ""}${path}${queryString ? `?${queryString}` : ""}`,
      {
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type && type !== ContentType.FormData
            ? { "Content-Type": type }
            : {}),
        },
        signal:
          (cancelToken
            ? this.createAbortSignal(cancelToken)
            : requestParams.signal) || null,
        body:
          typeof body === "undefined" || body === null
            ? null
            : payloadFormatter(body),
      },
    ).then(async (response) => {
      const r = response.clone() as HttpResponse<T, E>;
      r.data = null as unknown as T;
      r.error = null as unknown as E;

      const data = !responseFormat
        ? r
        : await response[responseFormat]()
            .then((data) => {
              if (r.ok) {
                r.data = data;
              } else {
                r.error = data;
              }
              return r;
            })
            .catch((e) => {
              r.error = e;
              return r;
            });

      if (cancelToken) {
        this.abortControllers.delete(cancelToken);
      }

      if (!response.ok) throw data;
      return data;
    });
  };
}

/**
 * @title API MiMascota
 * @version v1
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  api = {
    /**
     * No description
     *
     * @tags Login
     * @name LoginCreate
     * @summary Inicia sesión en el sistema validando credenciales y generando un token JWT.
     * @request POST:/api/Login
     * @secure
     */
    loginCreate: (data: LoginRequest, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Login`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Login
     * @name LoginRegisterCreate
     * @summary Registra un nuevo usuario en el sistema.
     * @request POST:/api/Login/register
     * @secure
     */
    loginRegisterCreate: (data: RegisterRequest, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Login/register`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Login
     * @name LoginRecoverCreate
     * @summary Genera una nueva contraseña aleatoria, la asigna al usuario y la envía al correo registrado.
     * @request POST:/api/Login/recover
     * @secure
     */
    loginRecoverCreate: (data: RecoverRequest, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Login/recover`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Persons
     * @name PersonsList
     * @summary Obtiene el listado de todas las personas activas.
     * @request GET:/api/Persons
     * @secure
     */
    personsList: (params: RequestParams = {}) =>
      this.request<TbPerson[], any>({
        path: `/api/Persons`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Persons
     * @name PersonsCreate
     * @summary Crea una nueva persona.
     * @request POST:/api/Persons
     * @secure
     */
    personsCreate: (data: TbPerson, params: RequestParams = {}) =>
      this.request<TbPerson, any>({
        path: `/api/Persons`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Persons
     * @name PersonsDetail
     * @summary Obtiene una persona activa por su ID.
     * @request GET:/api/Persons/{id}
     * @secure
     */
    personsDetail: (id: number, params: RequestParams = {}) =>
      this.request<TbPerson, void>({
        path: `/api/Persons/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Persons
     * @name PersonsUpdate
     * @summary Actualiza la información de una persona existente.
     * @request PUT:/api/Persons/{id}
     * @secure
     */
    personsUpdate: (id: number, data: TbPerson, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Persons/${id}`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Persons
     * @name PersonsDelete
     * @summary Realiza un borrado lógico (inhabilitación) de una persona.
     * @request DELETE:/api/Persons/{id}
     * @secure
     */
    personsDelete: (id: number, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Persons/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Profiles
     * @name ProfilesList
     * @summary Obtiene el listado de todos los perfiles activos.
     * @request GET:/api/Profiles
     * @secure
     */
    profilesList: (params: RequestParams = {}) =>
      this.request<TbProfile[], any>({
        path: `/api/Profiles`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Profiles
     * @name ProfilesCreate
     * @summary Crea un nuevo perfil.
     * @request POST:/api/Profiles
     * @secure
     */
    profilesCreate: (data: TbProfile, params: RequestParams = {}) =>
      this.request<TbProfile, any>({
        path: `/api/Profiles`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Profiles
     * @name ProfilesDetail
     * @summary Obtiene un perfil activo por su ID.
     * @request GET:/api/Profiles/{id}
     * @secure
     */
    profilesDetail: (id: number, params: RequestParams = {}) =>
      this.request<TbProfile, void>({
        path: `/api/Profiles/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Profiles
     * @name ProfilesUpdate
     * @summary Actualiza la información de un perfil existente.
     * @request PUT:/api/Profiles/{id}
     * @secure
     */
    profilesUpdate: (id: number, data: TbProfile, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Profiles/${id}`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Profiles
     * @name ProfilesDelete
     * @summary Realiza un borrado lógico (inhabilitación) de un perfil.
     * @request DELETE:/api/Profiles/{id}
     * @secure
     */
    profilesDelete: (id: number, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Profiles/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name UsersList
     * @summary Obtiene el listado de todos los usuarios activos.
     * @request GET:/api/Users
     * @secure
     */
    usersList: (params: RequestParams = {}) =>
      this.request<TbUser[], any>({
        path: `/api/Users`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name UsersCreate
     * @summary Crea un nuevo usuario.
     * @request POST:/api/Users
     * @secure
     */
    usersCreate: (data: TbUser, params: RequestParams = {}) =>
      this.request<TbUser, any>({
        path: `/api/Users`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name UsersDetail
     * @summary Obtiene un usuario activo por su ID.
     * @request GET:/api/Users/{id}
     * @secure
     */
    usersDetail: (id: number, params: RequestParams = {}) =>
      this.request<TbUser, void>({
        path: `/api/Users/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name UsersUpdate
     * @summary Actualiza la información de un usuario existente.
     * @request PUT:/api/Users/{id}
     * @secure
     */
    usersUpdate: (id: number, data: TbUser, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Users/${id}`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Users
     * @name UsersDelete
     * @summary Realiza un borrado lógico (inhabilitación) de un usuario.
     * @request DELETE:/api/Users/{id}
     * @secure
     */
    usersDelete: (id: number, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/Users/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),
  };
}
