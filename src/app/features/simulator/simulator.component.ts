import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-simulator',
  standalone: false,
  templateUrl: './simulator.component.html',
  styleUrl: './simulator.component.scss'
})
export class SimulatorComponent {

  form: FormGroup;


  totalIngresos = 0;
  ibc = 0;
  aporteSalud = 0;
  pagoEPS = 0;
  deficit = 0;

  mensaje = '';
  mostrarResultados = false;

  constructor(private fb: FormBuilder) {

    this.form = this.fb.group({

      tipoTrabajador: [
        'Dependiente',
        Validators.required
      ],

      cotizacion: [
        '',
        Validators.required
      ],

      diasIncapacidad: [
        '',
        Validators.required
      ],

      contratos: this.fb.array([
        this.crearContrato()
      ])

    });

  }



  crearContrato(): FormGroup {

    return this.fb.group({

      ingreso: [
        '',
        [
          Validators.required,
          Validators.min(1)
        ]
      ]

    });

  }

  get contratos(): FormArray {

    return this.form.get('contratos') as FormArray;

  }

  agregarContrato(): void {

    this.contratos.push(
      this.crearContrato()
    );

  }

  eliminarContrato(indice: number): void {

    if (this.contratos.length > 1) {

      this.contratos.removeAt(indice);

    }

  }



  calcular(): void {

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      return;

    }

    this.calcularIngresos();

    this.calcularIBC();

    this.calcularSalud();

    this.calcularPagoEPS();

    this.calcularDeficit();

    this.validarElusion();

    this.mostrarResultados = true;

  }



  calcularIngresos(): void {

    this.totalIngresos = 0;

    this.contratos.controls.forEach(control => {

      this.totalIngresos += Number(
        control.get('ingreso')?.value
      );

    });

  }



  calcularIBC(): void {

    this.ibc = this.totalIngresos;

  }



  calcularSalud(): void {

    this.aporteSalud = this.ibc * 0.125;

  }



  calcularPagoEPS(): void {

    const cotizacion = Number(
      this.form.value.cotizacion
    );

    this.pagoEPS = cotizacion * 0.67;

  }



  calcularDeficit(): void {

    this.deficit = this.totalIngresos - this.pagoEPS;

  }



  validarElusion(): void {

    const cotizacion = Number(
      this.form.value.cotizacion
    );

    if (cotizacion < this.ibc) {

      this.mensaje =
        '⚠ Está cotizando por debajo del IBC real. Existe riesgo de elusión.';

    } else {

      this.mensaje =
        '✅ La cotización coincide con los ingresos registrados.';

    }

  }



  cargarCasoAlejandro(): void {

    this.form.patchValue({

      tipoTrabajador: 'Independiente',

      cotizacion: 1300000,

      diasIncapacidad: 180

    });

    while (this.contratos.length > 1) {

      this.contratos.removeAt(1);

    }

    this.contratos.at(0).patchValue({

      ingreso: 12000000

    });

    this.calcular();

  }



  limpiar(): void {

    this.form.reset();

    while (this.contratos.length > 1) {

      this.contratos.removeAt(1);

    }

    this.contratos.at(0).reset();

    this.totalIngresos = 0;
    this.ibc = 0;
    this.aporteSalud = 0;
    this.pagoEPS = 0;
    this.deficit = 0;

    this.mensaje = '';

    this.mostrarResultados = false;

  }
}
