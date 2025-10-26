import { randomUUID } from "crypto";
import { Url } from "./urlShortenerModel";

const DEFAULT_TTL = 120; // 120 Seconds

class UrlShortnerStore {
  allUrlsData: Map<string, Url>;

  constructor() {
    this.allUrlsData = new Map();
  }

  addUrl(data: Partial<Url>) {
    const alias = data.alias ? data.alias : randomUUID();
    const ttl = data.ttl_seconds ? data.ttl_seconds : DEFAULT_TTL;

    const timer = setTimeout(() => {
      this.allUrlsData.delete(alias);
    }, ttl * 1000);

    const urlData: Url = {
      alias,
      long_url: data.long_url!,
      ttl_seconds: ttl,
      access_count: 0,
      access_times: [],
      timer,
    };

    this.allUrlsData.set(alias, urlData);

    return { short_url: alias };
  }

  getRedirectUrl(alias: string) {
    if (!this.allUrlsData.has(alias)) {
      return null;
    }
    const urlData = this.allUrlsData.get(alias)!;
    const newAccessTimes = [...urlData.access_times, new Date().toISOString()];
    const updatedUrlData = {
      ...urlData,
      access_count: urlData.access_count + 1,
      access_times: newAccessTimes.slice(-10),
    };
    this.allUrlsData.set(alias, updatedUrlData);

    return urlData?.long_url;
  }

  getUrlData(alias: string) {
    if (!this.allUrlsData.has(alias)) {
      return null;
    }

    const urlData = this.allUrlsData.get(alias);

    return {
      alias: urlData?.alias,
      long_url: urlData?.long_url,
      access_count: urlData?.access_count,
      access_times: urlData?.access_times,
    };
  }

  updateUrlData({
    new_alias,
    alias,
    ttl_seconds,
  }: {
    alias: string;
    new_alias?: string;
    ttl_seconds?: number;
  }) {
    if (!this.allUrlsData.has(alias)) {
      return null;
    }

    const urlData = this.allUrlsData.get(alias)!;

    let newTimer = undefined;
    if (ttl_seconds) {
      clearTimeout(urlData.timer);
      newTimer = setTimeout(() => {
        this.allUrlsData.delete(new_alias ? new_alias : alias);
      }, ttl_seconds * 1000);
    }

    const updatedUrlData = {
      ...urlData,
      alias: new_alias ?? urlData!.alias,
      ttl_seconds: ttl_seconds ?? urlData!.ttl_seconds,
      timer: newTimer ?? urlData?.timer,
      access_count: new_alias ? 0 : urlData.access_count,
      access_times: new_alias ? [] : urlData.access_times,
    };

    if (new_alias && new_alias !== alias) {
      this.allUrlsData.delete(alias);
    }

    this.allUrlsData.set(new_alias ? new_alias : alias, updatedUrlData);
    return true;
  }

  removeUrlData(alias: string) {
    if (!this.allUrlsData.has(alias)) {
      return null;
    }
    const urlData = this.allUrlsData.get(alias)!;
    if (urlData.timer) clearTimeout(urlData.timer);
    this.allUrlsData.delete(alias);

    return true;
  }
}

export { UrlShortnerStore }
