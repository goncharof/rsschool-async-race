const BASE_URL = 'http://localhost:3000';

export interface Car {
  id: number;
  name: string;
  color: string;
}

export interface EngineResponse {
  velocity: number;
  distance: number;
}

export interface Winner {
  id: number;
  wins: number;
  time: number;
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<{ data: T ; headers: Headers }> {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    throw new Error(await res.text());
  }
  const data = await res.json();
  return { data: data as T, headers: res.headers };
}

// Garage API
export async function getCars(
  page?: number,
  limit?: number,
): Promise<{ data: Car[]; totalCount?: number }> {
  const params = new URLSearchParams();
  if (page !== undefined) params.append('_page', page.toString());
  if (limit !== undefined) params.append('_limit', limit.toString());
  const query = params.toString() ? `?${params}` : '';
  const { data, headers } = await request<Car[]>(`/garage${query}`);
  const totalCount = headers.get('X-Total-Count');
  return { data, totalCount: totalCount ? Number(totalCount) : undefined };
}

export async function getCar(id: number): Promise<Car> {
  const { data } = await request<Car>(`/garage/${id}`);
  return data;
}

export async function createCar(
  car: Omit<Car, 'id'>,
): Promise<Car> {
  const { data } = await request<Car>(
    '/garage',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(car),
    },
  );
  return data;
}

export async function updateCar(
  id: number,
  car: Omit<Car, 'id'>,
): Promise<Car> {
  const { data } = await request<Car>(
    `/garage/${id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(car),
    },
  );
  return data;
}

export async function deleteCar(id: number): Promise<void> {
  await Promise.allSettled([
    deleteWinner(id),
    request<{}>(`/garage/${id}`, { method: 'DELETE' }),
  ]);
}

// Engine API
export async function startEngine(
  id: number,
): Promise<EngineResponse> {
  const { data } = await request<EngineResponse>(
    `/engine?id=${id}&status=started`,
    { method: 'PATCH' },
  );
  return data;
}

export async function stopEngine(
  id: number,
): Promise<EngineResponse> {
  const { data } = await request<EngineResponse>(
    `/engine?id=${id}&status=stopped`,
    { method: 'PATCH' },
  );
  return data;
}

export async function driveEngine(
  id: number,
  signal?: AbortSignal,
): Promise<{ success: boolean }> {
  const { data } = await request<{ success: boolean }>(
    `/engine?id=${id}&status=drive`,
    { method: 'PATCH', signal },
  );
  return data;
}

// Winners API
export async function getWinners(
  page?: number,
  limit?: number,
  sort?: 'id' | 'wins' | 'time',
  order?: 'ASC' | 'DESC',
): Promise<{ data: Winner[]; totalCount?: number }> {
  const params = new URLSearchParams();
  if (page !== undefined) params.append('_page', page.toString());
  if (limit !== undefined) params.append('_limit', limit.toString());
  if (sort) params.append('_sort', sort);
  if (order) params.append('_order', order);
  const query = params.toString() ? `?${params}` : '';
  const { data, headers } = await request<Winner[]>(`/winners${query}`);
  const totalCount = headers.get('X-Total-Count');
  return { data, totalCount: totalCount ? Number(totalCount) : undefined };
}

export async function getWinner(id: number): Promise<Winner> {
  try {
    const { data } = await request<Winner>(`/winners/${id}`);
    return data;
  } catch {
    throw new Error('Winner not found');
  }
}

export async function createWinner(
  winner: Omit<Winner, 'id'> & { id: number },
): Promise<Winner> {
  const { data } = await request<Winner>(
    '/winners',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(winner),
    },
  );
  return data;
}

export async function updateWinner(
  id: number,
  winner: Omit<Partial<Winner>, 'id'>,
): Promise<Winner> {
  const { data } = await request<Winner>(
    `/winners/${id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(winner),
    },
  );
  return data;
}

export async function deleteWinner(id: number): Promise<void> {
  try {
    await getWinner(id);
  } catch {
    console.log('Winner not found');
    return;
  }

  await request<{}>(`/winners/${id}`, { method: 'DELETE' });
}
