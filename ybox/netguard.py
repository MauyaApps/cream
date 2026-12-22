"""Network guard: patches Python's socket layer inside the sandbox child process.

Checking at the socket level (not in the language's own ``net`` function) also
covers redirects, downloads and anything else that opens a connection.
"""
import socket
import threading

_orig_getaddrinfo = socket.getaddrinfo
_orig_connect = socket.socket.connect
_local = threading.local()


def install(policy):
    ok_ips = set()

    def getaddrinfo(host, *a, **kw):
        if isinstance(host, bytes):
            host = host.decode("idna")
        if host not in (None, "") and not policy.host_allowed(str(host)):
            policy._deny("net", host, f"net:{host}")
        res = _orig_getaddrinfo(host, *a, **kw)
        for fam, _t, _p, _c, sa in res:
            ok_ips.add(sa[0])
        return res

    def connect(self, address):
        if self.family in (socket.AF_INET, socket.AF_INET6) and isinstance(address, tuple):
            ip = address[0]
            if "*" not in policy.net and ip not in ok_ips:
                policy._deny("net", ip, f"net:{ip}")
        elif self.family == getattr(socket, "AF_UNIX", None) and not policy.host_allowed("*"):
            policy._deny("net", str(address), "net:*")
        return _orig_connect(self, address)

    socket.getaddrinfo = getaddrinfo
    socket.socket.connect = connect
