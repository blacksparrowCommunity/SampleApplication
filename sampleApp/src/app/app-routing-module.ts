import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Adminscreen } from './screens/adminscreen/adminscreen';
import { Userscreen } from './screens/userscreen/userscreen';
import { Addrec } from './screens/adminscreen/addrec/addrec';

const routes: Routes = [
  {path:'', component: Login, pathMatch: 'full'},
  {path:'adminscreen', component: Adminscreen, pathMatch: 'full'},
  {path:'userscreen', component: Userscreen, pathMatch: 'full'},
  {path: 'addrec', component:Addrec}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
