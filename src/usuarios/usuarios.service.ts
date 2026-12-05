import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Usuario } from './usuario.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async registrar(nombre: string, correo: string, contrasena: string) {
    const correoLimpio = correo ? correo.trim().toLowerCase() : '';

    // Validación de formato de correo (debe contener @)
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio);
    if (!correoValido) {
      throw new BadRequestException('El correo no es válido: debe contener "@" (ej: nombre@dominio.com).');
    }

    // Validación de longitud de contraseña
    if (!contrasena || contrasena.length < 6) {
      throw new BadRequestException('La contraseña debe tener 6 caracteres o más.');
    }

    const existe = await this.usuarioRepository.findOne({ where: { correo: correoLimpio } });
    if (existe) {
      throw new BadRequestException('El correo ya se encuentra registrado.');
    }

    const hashedPassword = await bcrypt.hash(contrasena, 10);

    const nuevoUsuario = this.usuarioRepository.create({
      nombre,
      correo: correoLimpio,
      contrasena: hashedPassword,
    });
    await this.usuarioRepository.save(nuevoUsuario);

    return {
      mensaje: '¡Usuario registrado con éxito! Ya puedes iniciar sesión.',
    };
  }

  async login(correo: string, contrasena: string) {
    const correoLimpio = correo ? correo.trim().toLowerCase() : '';

    const usuario = await this.usuarioRepository.findOne({ where: { correo: correoLimpio } });
    if (!usuario) {
      throw new UnauthorizedException('Credenciales incorrectas o usuario no registrado.');
    }

    const esValida = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!esValida) {
      throw new UnauthorizedException('Contraseña incorrecta.');
    }

    // Token firmado con el id y el rol del usuario
    const token = this.jwtService.sign({
      sub: usuario.idUsuario,
      nombre: usuario.nombre,
      rol: usuario.rol,
    });

    return {
      mensaje: 'Login exitoso',
      id_usuario: usuario.idUsuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      token,
    };
  }
}