import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class SearchBarComponent implements OnInit {
  @Input() defaultFieldValue: string = '';
  @Output() searchEvent = new EventEmitter<string | null>();

  searchTerm: string | null = null;

  constructor() {}

  ngOnInit() {
    this.searchTerm = this.defaultFieldValue;
  }

  onSearchChange(event: any) {
    this.searchTerm = event.target.value;
    this.searchEvent.emit(this.searchTerm ? this.searchTerm.trim() : null);
  }

  onClearSearch() {
    this.searchTerm = null;
    this.searchEvent.emit(null);
  }

  setSearchTerm(term: string | null) {
    this.searchTerm = term;
    this.searchEvent.emit(this.searchTerm ? this.searchTerm.trim() : null);
  }
}
