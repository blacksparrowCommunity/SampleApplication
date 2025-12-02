import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatDialogModule} from '@angular/material/dialog';
import {MatDatepickerModule} from '@angular/material/datepicker';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Login } from './auth/login/login';
import { Userscreen } from './screens/userscreen/userscreen';
import { Adminscreen } from './screens/adminscreen/adminscreen';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withFetch, withInterceptorsFromDi } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideNativeDateAdapter } from '@angular/material/core';
import { Addrec } from './screens/adminscreen/addrec/addrec';
import { Editrec } from './screens/adminscreen/editrec/editrec';
import { Delrec } from './screens/adminscreen/delrec/delrec';
import { Header } from './comps/header/header';


@NgModule({
  declarations: [
    App,
    Login,
    Userscreen,
    Adminscreen,
    Addrec,
    Editrec,
    Delrec,
    Header,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    MatButtonModule,
    MatCardModule,
    MatInputModule,
    FormsModule,
    MatFormFieldModule,
    MatDialogModule,
    MatDatepickerModule
  ],
  providers: [
    provideClientHydration(),
    provideHttpClient(withInterceptorsFromDi(), withFetch()),
    provideNativeDateAdapter()
  ],
  bootstrap: [App]
})
export class AppModule { }
