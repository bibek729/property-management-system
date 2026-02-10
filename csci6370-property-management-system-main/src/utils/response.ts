export function success<T>(data: T, message = 'OK') {
  return { success: true, message, data };
}

export function paginated<T>(
  data: T[],
  page?: number | string,
  limit?: number | string,
  total?: number | string,
) {
  return {
    success: true,
    message: 'OK',
    meta: {
      page: Number(page || 1),
      limit: Number(limit || 20),
      returned: data.length,
      total: Number(total || data.length),
    },
    data,
  };
}

export function error(message = 'Something went wrong', status = 500) {
  return { success: false, message, status };
}
