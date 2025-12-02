import { Component, OnInit } from '@angular/core';
import { Services } from '../../../services';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Adminscreen } from '../adminscreen';

@Component({
  selector: 'app-addrec',
  standalone: false,
  templateUrl: './addrec.html',
  styleUrl: './addrec.css',
})
export class Addrec implements OnInit {

  nomineeData = {
    firstName: '',
    lastName: '',
    mobile: '',
    nominationDate: '',   
  }

  constructor(private service: Services, private dialog: MatDialog, private router: Router, private dialogref: MatDialogRef<Adminscreen>,){

  }

  ngOnInit(): void {
    //throw new Error('Method not implemented.');
  }

  addNew(){
    if (!this.isValid()){
       alert("Please fill in all required fields before submitting.");
      return;
    }
    this.service.addnew(this.nomineeData).subscribe (
      ()=>{
        this.dialog.closeAll();
        this.router.navigate(['adminscreen']);
        this.dialogref.close('submitted');
        console.log(this.nomineeData);
      },
      error => {
        //console.error('Error adding employee:', error);
        alert("Some fields are missing, please check and try again");
      }
    )
  }

   isValid(): boolean {
    return this.nomineeData.firstName !== '' &&
    this.nomineeData.lastName !== '' &&
    this.nomineeData.mobile !== '' &&
    this.nomineeData.nominationDate !== '';
  }


}
