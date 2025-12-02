import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Services, Nomination } from '../../../services';

@Component({
  selector: 'app-editrec',
  // remove standalone property if you're using NgModules, or set standalone:true and add imports if using standalone
  templateUrl: './editrec.html',
  styleUrls: ['./editrec.css'],
  standalone: false
})
export class Editrec implements OnInit {
  nomineeData: Partial<Nomination> = {};      // object, not array
  originalNomineeData: Partial<Nomination> = {};

  // data can be { nomination } or { NominationId: '123' } depending on how you open the dialog
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: Services,
    private dialogRef: MatDialogRef<Editrec>
  ) {}

  ngOnInit(): void {
    // If parent passed the full nomination object, use it
    if (this.data?.nomination) {
      // clone to avoid mutating parent object directly
      this.nomineeData = { ...this.data.nomination };
      this.originalNomineeData = { ...this.data.nomination };
      // convert NominationDate string to Date for mat-datepicker if necessary
      if (this.nomineeData.NominationDate) {
        this.nomineeData.NominationDate = new Date(this.nomineeData.NominationDate) as any;
      }
      return;
    }

    // Otherwise, if parent passed an id, fetch it from server
    const id = this.data?.NominationId ?? this.data?.id;
    if (id) {
      this.service.getNominationById(id).subscribe({
        next: (res) => {
          this.nomineeData = { ...res };
          this.originalNomineeData = { ...res };
          if (this.nomineeData.NominationDate) {
            this.nomineeData.NominationDate = new Date(this.nomineeData.NominationDate) as any;
          }
        },
        error: (err) => {
          console.error('Failed to load nomination:', err);
          alert('Failed to load nomination details.');
          this.dialogRef.close();
        }
      });
    } else {
      // Nothing provided — keep blank
      this.nomineeData = {};
      this.originalNomineeData = {};
    }
  }

  // Called when pressing Save
  updateNominee(): void {
    // Basic validation example — ensure FirstName exists
    if (!this.nomineeData.FirstName || this.nomineeData.FirstName.trim() === '') {
      alert('First name is required.');
      return;
    }

    // confirm before sending
    const confirmed = confirm('Are you sure you want to save the modifications?');
    if (!confirmed) return;

    // Prepare payload: convert Date to ISO / yyyy-MM-dd as backend expects
    const payload: any = { ...this.nomineeData };
    if (payload.NominationDate instanceof Date) {
      // Use yyyy-MM-dd (no timezone) to avoid shifting by timezone
      const d = payload.NominationDate as Date;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      payload.NominationDate = `${yyyy}-${mm}-${dd}`;
    } else if (typeof payload.NominationDate === 'string') {
      // maybe already in ISO; optionally normalize
    }

    const id = this.data?.nomination?.NominationID ?? this.data?.NominationId ?? this.data?.id;
    if (!id) {
      alert('Missing Nomination ID — cannot update.');
      return;
    }

    this.service.updateDetailsById(id, payload).subscribe({
      next: (res) => {
        // close and signal parent to refresh
        this.dialogRef.close('submitted');
      },
      error: (err) => {
        console.error('Error updating nomination:', err);
        alert('Failed to update nomination. Please try again.');
      }
    });
  }
}
