import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Pokemon {
  id: number;
  name: string;
  image: string;
  types: string[];
  height: number;
  weight: number;
  base_experience: number | null;
}

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-explore',
  styleUrl: './explore.css',
  templateUrl: './explore.html',
})
export class Explore implements OnInit {
  private apiUrl = 'https://pokeapi.co/api/v2/pokemon';

  pokemonList: Pokemon[] = [];
  filteredPokemon: Pokemon[] = [];

  pokemonTypes: string[] = [
    'normal',
    'fire',
    'water',
    'electric',
    'grass',
    'ice',
    'fighting',
    'poison',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'dark',
    'steel',
    'fairy',
  ];

  searchTerm = '';
  selectedType = '';

  limit = 20;
  offset = 0;

  isLoading = false;
  isLoadingMore = false;
  hasMore = true;

  errorMessage = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadPokemon();
  }

  async loadPokemon(): Promise<void> {
    this.isLoading = this.offset === 0;
    this.isLoadingMore = this.offset > 0;
    this.errorMessage = '';

    try {
      const response = await fetch(`${this.apiUrl}?limit=${this.limit}&offset=${this.offset}`);

      if (!response.ok) {
        throw new Error('Failed to fetch Pokémon list');
      }

      const data = await response.json();

      const pokemonDetails = await Promise.all(
        data.results.map(async (pokemon: any) => {
          const detailsResponse = await fetch(pokemon.url);

          if (!detailsResponse.ok) {
            throw new Error('Failed to fetch Pokémon details');
          }

          const details = await detailsResponse.json();

          return this.mapPokemon(details);
        }),
      );

      this.pokemonList = [...this.pokemonList, ...pokemonDetails];

      this.hasMore = data.next !== null;

      this.applyFilters();
    } catch (error) {
      this.errorMessage = 'Unable to load Pokémon. Please try again.';

      console.error(error);
    } finally {
      this.isLoading = false;
      this.isLoadingMore = false;
    }
  }

  private mapPokemon(data: any): Pokemon {
    return {
      id: data.id,
      name: data.name,

      image:
        data.sprites?.other?.['official-artwork']?.front_default ||
        data.sprites?.other?.home?.front_default ||
        data.sprites?.front_default ||
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png',

      types: data.types.map((item: any) => item.type.name),

      height: data.height,
      weight: data.weight,

      base_experience: data.base_experience,
    };
  }

  loadMore(): void {
    if (this.hasMore && !this.isLoadingMore) {
      this.offset += this.limit;
      this.loadPokemon();
    }
  }

  searchPokemon(): void {
    this.applyFilters();
  }

  filterByType(type: string): void {
    this.selectedType = type;
    this.applyFilters();
  }

  applyFilters(): void {
    const search = this.searchTerm.trim().toLowerCase();

    this.filteredPokemon = this.pokemonList.filter((pokemon) => {
      const matchesName =
        pokemon.name.toLowerCase().includes(search) || pokemon.id.toString() === search;

      const matchesType = !this.selectedType || pokemon.types.includes(this.selectedType);

      return matchesName && matchesType;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedType = '';

    this.applyFilters();
  }

  getTypeClass(type: string): string {
    const colors: Record<string, string> = {
      normal: 'bg-secondary',
      fire: 'bg-danger',
      water: 'bg-primary',
      electric: 'bg-warning text-dark',
      grass: 'bg-success',
      ice: 'bg-info text-dark',
      fighting: 'bg-danger',
      poison: 'bg-dark',
      ground: 'bg-warning text-dark',
      flying: 'bg-info text-dark',
      psychic: 'bg-danger',
      bug: 'bg-success',
      rock: 'bg-secondary',
      ghost: 'bg-dark',
      dragon: 'bg-primary',
      dark: 'bg-dark',
      steel: 'bg-secondary',
      fairy: 'bg-pink text-dark',
    };

    return colors[type] || 'bg-secondary';
  }

  viewPokemon(id: number): void {
    this.router.navigate(['/pokemon', id]);
  }
}
