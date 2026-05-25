import { Injectable } from '@nestjs/common';

/**
 * Mascara dados pessoais antes de retornar em respostas API ou logs.
 *
 * Padrão definido em CLAUDE.md:
 * - CPF:   ***.***.***-89
 * - Email: j***@gmail.com
 * - Phone: (11) ****-1234
 */
@Injectable()
export class PiiMaskerService {
  static maskCpf(cpf: string | null | undefined): string | null {
    if (!cpf) return null;
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) return cpf;
    return `***.***.***-${digits.slice(-2)}`;
  }

  static maskEmail(email: string | null | undefined): string | null {
    if (!email) return null;
    if (!email.includes('@')) return email;
    const [local, domain] = email.split('@', 2);
    const firstChar = local[0] || '';
    return `${firstChar}***@${domain}`;
  }

  static maskPhone(phone: string | null | undefined): string | null {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) return phone;
    const ddd = digits.slice(0, 2);
    const lastFour = digits.slice(-4);
    return `(${ddd}) ****-${lastFour}`;
  }
}
