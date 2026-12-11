import {deriveCoatLength, deriveSizeBand} from '@/api/breed-size';
import type {Breed, BreedGroup, BreedListRow} from '@/api/types';
import {
  getDatabase,
  getMetadata,
  setMetadata,
} from '@/db/database';
import {
  SYNC_METADATA_LAST_ERROR,
  SYNC_METADATA_LAST_FULL_SYNC,
} from '@/config';

export type SyncResult = {
  breedCount: number;
  groupCount: number;
  syncedAt: number;
};

function getThumbUrl(breed: Breed): string | null {
  return breed.attributes.images[0]?.thumb ?? null;
}

export function upsertGroups(groups: BreedGroup[]): void {
  const db = getDatabase();
  for (const group of groups) {
    db.execute(
      `INSERT INTO groups (id, name) VALUES (?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name`,
      [group.id, group.name],
    );
  }
}

export function upsertBreeds(breeds: Breed[], syncedAt: number): void {
  const db = getDatabase();

  for (const breed of breeds) {
    const coatLength = deriveCoatLength(breed.attributes);
    const sizeBand = deriveSizeBand(breed.attributes);
    const otherNamesJson = JSON.stringify(breed.attributes.other_names);
    const attributesJson = JSON.stringify(breed.attributes);
    const thumbUrl = getThumbUrl(breed);

    db.execute(
      `INSERT INTO breeds (
        id, group_id, name, hypoallergenic, coat_length, size_band,
        other_names_json, attributes_json, thumb_url, synced_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        group_id = excluded.group_id,
        name = excluded.name,
        hypoallergenic = excluded.hypoallergenic,
        coat_length = excluded.coat_length,
        size_band = excluded.size_band,
        other_names_json = excluded.other_names_json,
        attributes_json = excluded.attributes_json,
        thumb_url = excluded.thumb_url,
        synced_at = excluded.synced_at`,
      [
        breed.id,
        breed.groupId,
        breed.attributes.name,
        breed.attributes.hypoallergenic ? 1 : 0,
        coatLength,
        sizeBand,
        otherNamesJson,
        attributesJson,
        thumbUrl,
        syncedAt,
      ],
    );

    db.execute('DELETE FROM breed_images WHERE breed_id = ?', [breed.id]);

    for (const image of breed.attributes.images) {
      db.execute(
        `INSERT INTO breed_images (
          id, breed_id, thumb_url, medium_url, large_url, attribution_json
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          image.id,
          breed.id,
          image.thumb,
          image.medium,
          image.large,
          JSON.stringify(image.attribution),
        ],
      );
    }
  }
}

export function persistSyncResult(
  groups: BreedGroup[],
  breeds: Breed[],
): SyncResult {
  const syncedAt = Date.now();
  upsertGroups(groups);
  upsertBreeds(breeds, syncedAt);
  setMetadata(SYNC_METADATA_LAST_FULL_SYNC, String(syncedAt));
  setMetadata(SYNC_METADATA_LAST_ERROR, '');
  return {breedCount: breeds.length, groupCount: groups.length, syncedAt};
}

export function recordSyncError(message: string): void {
  setMetadata(SYNC_METADATA_LAST_ERROR, message);
}

export function getLastSyncedAt(): number | null {
  const value = getMetadata(SYNC_METADATA_LAST_FULL_SYNC);
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getLastSyncError(): string | null {
  const value = getMetadata(SYNC_METADATA_LAST_ERROR);
  return value && value.length > 0 ? value : null;
}

export function getAllGroups(): BreedGroup[] {
  const db = getDatabase();
  const result = db.execute('SELECT id, name FROM groups ORDER BY name ASC');
  const groups: BreedGroup[] = [];
  if (!result.rows) {
    return groups;
  }

  for (let i = 0; i < result.rows.length; i += 1) {
    const row = result.rows.item(i) as {id: string; name: string};
    groups.push({id: row.id, name: row.name});
  }
  return groups;
}

export function getBreedListRows(): BreedListRow[] {
  const db = getDatabase();
  const result = db.execute(
    `SELECT
      b.id, b.name, b.group_id, g.name AS group_name, b.thumb_url,
      b.hypoallergenic, b.coat_length, b.size_band, b.other_names_json,
      b.attributes_json
     FROM breeds b
     LEFT JOIN groups g ON g.id = b.group_id
     ORDER BY g.name ASC, b.name ASC`,
  );

  const rows: BreedListRow[] = [];
  if (!result.rows) {
    return rows;
  }

  for (let i = 0; i < result.rows.length; i += 1) {
    const row = result.rows.item(i) as {
      id: string;
      name: string;
      group_id: string;
      group_name: string | null;
      thumb_url: string | null;
      hypoallergenic: number;
      coat_length: string;
      size_band: string;
      other_names_json: string;
      attributes_json: string;
    };

    let traits;
    try {
      const attributes = JSON.parse(row.attributes_json) as {
        traits: BreedListRow['traits'];
      };
      traits = attributes.traits;
    } catch {
      traits = {
        energy: 0,
        barking: 0,
        drooling: 0,
        grooming: 0,
        shedding: 0,
        trainability: 0,
        good_with_dogs: 0,
        exercise_minutes: 0,
        apartment_friendly: 0,
        good_with_children: 0,
        good_with_strangers: 0,
        temperament: [],
      };
    }

    let otherNames: string[] = [];
    try {
      otherNames = JSON.parse(row.other_names_json) as string[];
    } catch {
      otherNames = [];
    }

    rows.push({
      id: row.id,
      name: row.name,
      groupId: row.group_id,
      groupName: row.group_name ?? 'Unknown',
      thumbUrl: row.thumb_url,
      hypoallergenic: row.hypoallergenic === 1,
      coatLength: row.coat_length as BreedListRow['coatLength'],
      sizeBand: row.size_band as BreedListRow['sizeBand'],
      otherNames,
      traits,
    });
  }

  return rows;
}

export function getBreedById(id: string): Breed | null {
  const db = getDatabase();
  const result = db.execute(
    'SELECT id, group_id, attributes_json FROM breeds WHERE id = ? LIMIT 1',
    [id],
  );

  if (!result.rows || result.rows.length === 0) {
    return null;
  }

  const row = result.rows.item(0) as {
    id: string;
    group_id: string;
    attributes_json: string;
  };

  try {
    const attributes = JSON.parse(row.attributes_json) as Breed['attributes'];
    return {id: row.id, groupId: row.group_id, attributes};
  } catch {
    return null;
  }
}

export function getBreedCount(): number {
  const db = getDatabase();
  const result = db.execute('SELECT COUNT(*) as count FROM breeds');
  if (!result.rows || result.rows.length === 0) {
    return 0;
  }
  const row = result.rows.item(0) as {count: number};
  return row.count ?? 0;
}