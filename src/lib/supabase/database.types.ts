export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      alumnos: {
        Row: {
          activo: boolean
          apellidos: string
          busqueda: string | null
          created_at: string
          escuela_id: string
          grado: string
          grupo: string | null
          id: string
          nivel: string
          nombre: string
          tutor_correo: string | null
          tutor_nombre: string | null
          tutor_telefono: string | null
        }
        Insert: {
          activo?: boolean
          apellidos: string
          busqueda?: string | null
          created_at?: string
          escuela_id: string
          grado: string
          grupo?: string | null
          id?: string
          nivel: string
          nombre: string
          tutor_correo?: string | null
          tutor_nombre?: string | null
          tutor_telefono?: string | null
        }
        Update: {
          activo?: boolean
          apellidos?: string
          busqueda?: string | null
          created_at?: string
          escuela_id?: string
          grado?: string
          grupo?: string | null
          id?: string
          nivel?: string
          nombre?: string
          tutor_correo?: string | null
          tutor_nombre?: string | null
          tutor_telefono?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alumnos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      becas: {
        Row: {
          alumno_id: string
          aplica_inscripcion: boolean
          ciclo_id: string
          created_at: string
          escuela_id: string
          id: string
          motivo: string | null
          tipo: Database["public"]["Enums"]["tipo_beca"]
          valor: number
        }
        Insert: {
          alumno_id: string
          aplica_inscripcion?: boolean
          ciclo_id: string
          created_at?: string
          escuela_id: string
          id?: string
          motivo?: string | null
          tipo?: Database["public"]["Enums"]["tipo_beca"]
          valor: number
        }
        Update: {
          alumno_id?: string
          aplica_inscripcion?: boolean
          ciclo_id?: string
          created_at?: string
          escuela_id?: string
          id?: string
          motivo?: string | null
          tipo?: Database["public"]["Enums"]["tipo_beca"]
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "becas_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "becas_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "v_saldos_alumno"
            referencedColumns: ["alumno_id"]
          },
          {
            foreignKeyName: "becas_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "ciclos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "becas_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      cargos: {
        Row: {
          alumno_id: string
          ciclo_id: string | null
          concepto: Database["public"]["Enums"]["concepto_cargo"]
          created_at: string
          descripcion: string
          escuela_id: string
          id: string
          monto: number
          periodo: string | null
          vence: string
        }
        Insert: {
          alumno_id: string
          ciclo_id?: string | null
          concepto: Database["public"]["Enums"]["concepto_cargo"]
          created_at?: string
          descripcion: string
          escuela_id: string
          id?: string
          monto: number
          periodo?: string | null
          vence: string
        }
        Update: {
          alumno_id?: string
          ciclo_id?: string | null
          concepto?: Database["public"]["Enums"]["concepto_cargo"]
          created_at?: string
          descripcion?: string
          escuela_id?: string
          id?: string
          monto?: number
          periodo?: string | null
          vence?: string
        }
        Relationships: [
          {
            foreignKeyName: "cargos_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargos_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "v_saldos_alumno"
            referencedColumns: ["alumno_id"]
          },
          {
            foreignKeyName: "cargos_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "ciclos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      ciclos: {
        Row: {
          activo: boolean
          created_at: string
          escuela_id: string
          id: string
          inicio: string
          meses: number
          nombre: string
        }
        Insert: {
          activo?: boolean
          created_at?: string
          escuela_id: string
          id?: string
          inicio: string
          meses?: number
          nombre: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          escuela_id?: string
          id?: string
          inicio?: string
          meses?: number
          nombre?: string
        }
        Relationships: [
          {
            foreignKeyName: "ciclos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          created_at: string
          id: string
          nombre: string
        }
        Insert: {
          created_at?: string
          id?: string
          nombre: string
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      escuelas: {
        Row: {
          cliente_id: string
          created_at: string
          dia_vencimiento: number
          id: string
          nombre: string
          nombre_corto: string | null
        }
        Insert: {
          cliente_id: string
          created_at?: string
          dia_vencimiento?: number
          id?: string
          nombre: string
          nombre_corto?: string | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          dia_vencimiento?: number
          id?: string
          nombre?: string
          nombre_corto?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "escuelas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      gastos: {
        Row: {
          categoria: string
          created_at: string
          descripcion: string
          escuela_id: string
          fecha: string
          id: string
          metodo: Database["public"]["Enums"]["metodo_pago"]
          monto: number
          registrado_por: string | null
        }
        Insert: {
          categoria: string
          created_at?: string
          descripcion: string
          escuela_id: string
          fecha?: string
          id?: string
          metodo?: Database["public"]["Enums"]["metodo_pago"]
          monto: number
          registrado_por?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string
          descripcion?: string
          escuela_id?: string
          fecha?: string
          id?: string
          metodo?: Database["public"]["Enums"]["metodo_pago"]
          monto?: number
          registrado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gastos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      membresias: {
        Row: {
          created_at: string
          escuela_id: string
          rol: Database["public"]["Enums"]["rol_escuela"]
          usuario_id: string
        }
        Insert: {
          created_at?: string
          escuela_id: string
          rol?: Database["public"]["Enums"]["rol_escuela"]
          usuario_id: string
        }
        Update: {
          created_at?: string
          escuela_id?: string
          rol?: Database["public"]["Enums"]["rol_escuela"]
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membresias_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      pagos: {
        Row: {
          alumno_id: string
          cargo_id: string
          created_at: string
          escuela_id: string
          fecha: string
          id: string
          metodo: Database["public"]["Enums"]["metodo_pago"]
          monto: number
          referencia: string | null
          registrado_por: string | null
        }
        Insert: {
          alumno_id: string
          cargo_id: string
          created_at?: string
          escuela_id: string
          fecha?: string
          id?: string
          metodo: Database["public"]["Enums"]["metodo_pago"]
          monto: number
          referencia?: string | null
          registrado_por?: string | null
        }
        Update: {
          alumno_id?: string
          cargo_id?: string
          created_at?: string
          escuela_id?: string
          fecha?: string
          id?: string
          metodo?: Database["public"]["Enums"]["metodo_pago"]
          monto?: number
          referencia?: string | null
          registrado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pagos_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "v_saldos_alumno"
            referencedColumns: ["alumno_id"]
          },
          {
            foreignKeyName: "pagos_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_cargo_id_fkey"
            columns: ["cargo_id"]
            isOneToOne: false
            referencedRelation: "v_cargos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          created_at: string
          id: string
          nombre: string | null
        }
        Insert: {
          created_at?: string
          id: string
          nombre?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string | null
        }
        Relationships: []
      }
      tarifas: {
        Row: {
          ciclo_id: string
          colegiatura: number
          escuela_id: string
          id: string
          inscripcion: number
          nivel: string
        }
        Insert: {
          ciclo_id: string
          colegiatura?: number
          escuela_id: string
          id?: string
          inscripcion?: number
          nivel: string
        }
        Update: {
          ciclo_id?: string
          colegiatura?: number
          escuela_id?: string
          id?: string
          inscripcion?: number
          nivel?: string
        }
        Relationships: [
          {
            foreignKeyName: "tarifas_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "ciclos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarifas_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      uniformes: {
        Row: {
          escuela_id: string
          existencia: number
          id: string
          minimo: number
          precio: number
          prenda: string
          talla: string
        }
        Insert: {
          escuela_id: string
          existencia?: number
          id?: string
          minimo?: number
          precio?: number
          prenda: string
          talla: string
        }
        Update: {
          escuela_id?: string
          existencia?: number
          id?: string
          minimo?: number
          precio?: number
          prenda?: string
          talla?: string
        }
        Relationships: [
          {
            foreignKeyName: "uniformes_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_cargos: {
        Row: {
          alumno_id: string | null
          ciclo_id: string | null
          concepto: Database["public"]["Enums"]["concepto_cargo"] | null
          created_at: string | null
          descripcion: string | null
          descuento: number | null
          escuela_id: string | null
          estado: string | null
          id: string | null
          monto: number | null
          pagado: number | null
          periodo: string | null
          saldo: number | null
          total: number | null
          vence: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cargos_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargos_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "v_saldos_alumno"
            referencedColumns: ["alumno_id"]
          },
          {
            foreignKeyName: "cargos_ciclo_id_fkey"
            columns: ["ciclo_id"]
            isOneToOne: false
            referencedRelation: "ciclos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cargos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_saldos_alumno: {
        Row: {
          activo: boolean | null
          alumno_id: string | null
          apellidos: string | null
          busqueda: string | null
          cargos_vencidos: number | null
          escuela_id: string | null
          grado: string | null
          grupo: string | null
          nivel: string | null
          nombre: string | null
          por_vencer: number | null
          tutor_nombre: string | null
          tutor_telefono: string | null
          vencido: number | null
          vencido_desde: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alumnos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      ajustar_existencia: {
        Args: { p_delta: number; p_uniforme: string }
        Returns: number
      }
      es_admin: { Args: { p_escuela: string }; Returns: boolean }
      es_miembro: { Args: { p_escuela: string }; Returns: boolean }
      generar_cargos: {
        Args: { p_alumno: string; p_desde?: string }
        Returns: number
      }
      normalizar: { Args: { t: string }; Returns: string }
      puede_escribir: { Args: { p_escuela: string }; Returns: boolean }
      resumen_escuelas: {
        Args: { p_escuelas: string[]; p_mes: string }
        Returns: {
          alumnos: number
          alumnos_con_adeudo: number
          cobrado_mes: number
          escuela_id: string
          gastos_mes: number
          vencido: number
        }[]
      }
      resumen_mensual: {
        Args: { p_desde: string; p_escuelas: string[]; p_hasta: string }
        Returns: {
          gastos: number
          ingresos: number
          mes: string
        }[]
      }
    }
    Enums: {
      concepto_cargo: "inscripcion" | "colegiatura" | "uniforme" | "otro"
      metodo_pago: "efectivo" | "transferencia" | "tarjeta" | "deposito"
      rol_escuela: "dueno" | "admin" | "cajero" | "consulta"
      tipo_beca: "porcentaje" | "monto"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      concepto_cargo: ["inscripcion", "colegiatura", "uniforme", "otro"],
      metodo_pago: ["efectivo", "transferencia", "tarjeta", "deposito"],
      rol_escuela: ["dueno", "admin", "cajero", "consulta"],
      tipo_beca: ["porcentaje", "monto"],
    },
  },
} as const

