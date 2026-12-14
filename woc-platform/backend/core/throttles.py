from rest_framework.throttling import AnonRateThrottle


class PublicReadThrottle(AnonRateThrottle):
    """High-ceiling read throttle for anonymous public catalog GET views used by SSR and prefetches."""

    scope = 'public_read'
    rate = '5000/hour'
