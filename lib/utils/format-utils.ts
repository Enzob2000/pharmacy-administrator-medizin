/**
 * FormatUtils - Clase utilitaria para manejo masivo de validaciones y formatos contables.
 * Esta clase centraliza la lógica de validación de RIF, bancos y restricciones de entrada.
 */
export class FormatUtils {
  /**
   * Lista oficial de códigos bancarios de Venezuela.
   */
  static VENEZUELAN_BANKS = [
    { label: "BANCO DE VENEZUELA", value: "0102" },
    { label: "VENEZOLANO DE CRÉDITO", value: "0104" },
    { label: "BANCO MERCANTIL", value: "0105" },
    { label: "BANCO PROVINCIAL", value: "0108" },
    { label: "BANCO EXTERIOR", value: "0114" },
    { label: "BANCO OCCIDENTAL DE DESCUENTO (BOD)", value: "0116" },
    { label: "BANCO CARONÍ", value: "0128" },
    { label: "BANESCO", value: "0134" },
    { label: "BANCO PLAZA", value: "0138" },
    { label: "BANCO FONDO COMÚN (BFC)", value: "0151" },
    { label: "100% BANCO", value: "0156" },
    { label: "BANCO DEL SUR", value: "0157" },
    { label: "BANCO DEL TESORO", value: "0163" },
    { label: "BANCO AGRÍCOLA DE VENEZUELA", value: "0166" },
    { label: "BANCRECER", value: "0168" },
    { label: "MIBANCO", value: "0169" },
    { label: "BANCO ACTIVO", value: "0171" },
    { label: "BANCAMIGA", value: "0172" },
    { label: "BANPLUS", value: "0174" },
    { label: "BANCO BICENTENARIO DEL PUEBLO", value: "0175" },
    { label: "BANCARIBE", value: "0114" },
    { label: "BNC (BANCO NACIONAL DE CRÉDITO)", value: "0191" },
    { label: "R4 BANCO MICFRONINANCIERO", value: "0169" },
  ];

  /**
   * Valida si un número de RIF está en el rango permitido (1,000,000 - 999,999,999).
   * @param numero El cuerpo numérico del RIF.
   */
  static validateRIF(numero: string | number): boolean {
    const val = typeof numero === "string" ? parseInt(numero) : numero;
    return !isNaN(val) && val >= 1000000 && val <= 999999999;
  }

  /**
   * Formatea un RIF al estilo estándar J-DIGITOS-DIGITO.
   */
  static formatRIF(numero: string, sufijo: string): string {
    return `J-${numero}-${sufijo}`;
  }

  /**
   * Obtiene el nombre de un banco a partir de su código de 4 dígitos.
   */
  static getBankName(codigo: string): string {
    return (
      this.VENEZUELAN_BANKS.find((b) => b.value === codigo)?.label ||
      "BANCO DESCONOCIDO"
    );
  }

  /**
   * Restringe la entrada de año a máximo 4 dígitos.
   * Útil para eventos onChange de inputs de fecha o texto.
   */
  static restrictYear(value: string): string {
    return value.slice(0, 4);
  }

  /**
   * Valida que la fecha de vencimiento sea mayor o igual a la fecha de factura.
   */
  static validateDates(factura: string, vencimiento: string): boolean {
    if (!factura || !vencimiento) return true;
    return new Date(vencimiento) >= new Date(factura);
  }

  /**
   * Valida montos según el tipo de campo contable.
   * @param value El monto a validar.
   * @param strictlyPositive Si debe ser >= 1 (ej. costos, cuentas xc).
   */
  static validateAmount(
    value: string | number,
    strictlyPositive: boolean = false,
  ): boolean {
    const val = typeof value === "string" ? parseFloat(value) : value;
    if (isNaN(val)) return false;
    return strictlyPositive ? val >= 1 : val >= 0;
  }
}
