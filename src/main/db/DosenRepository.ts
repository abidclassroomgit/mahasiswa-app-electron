import { Repository } from './Repository';
import { Dosen } from '../models/Dosen';
import { Database as DB } from 'better-sqlite3';

export class DosenRepository extends Repository<Dosen> {
    constructor(db: DB) {
        super(db, 'dosen');
    }

    insert(data: Omit<Dosen, 'id'>): Dosen {
        const existing = this.db
            .prepare(`SELECT * FROM dosen WHERE nidn = ?`)
            .get(data.nidn) as Dosen | undefined;
        if (existing) {
            throw new Error('NIDN sudah terdaftar. Gunakan NIDN berbeda.');
        }
        const stmt = this.db.prepare(`
INSERT INTO dosen (nidn, nama, fakultas, gelar)
VALUES (@nidn, @nama, @fakultas, @gelar)
`);
        const result = stmt.run(data);
        return { id: Number(result.lastInsertRowid), ...data };
    }

    update(id: number, data: Partial<Dosen>): Dosen | undefined {
        const existing = this.findById(id);
        if (!existing) return undefined;
        if (data.nidn) {
            const duplicate = this.db
                .prepare(`SELECT * FROM dosen WHERE nidn = ?`)
                .get(data.nidn) as Dosen | undefined;
            if (duplicate && duplicate.id !== id) {
                throw new Error('NIDN sudah terdaftar pada dosen lain.');
            }
        }
        const updated = { ...existing, ...data };
        this.db.prepare(`
UPDATE dosen
SET nidn = @nidn, nama = @nama, fakultas = @fakultas, gelar = @gelar
WHERE id = @id
`).run(updated);
        return updated;
    }
}
